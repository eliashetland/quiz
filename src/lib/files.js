const TYPES = [{ description: 'Quiz file', accept: { 'application/json': ['.json'] } }]
const cancelled = (error) => {
  if (error.name === 'AbortError') return null
  throw error
}

/** Returns { text, handle } or null if cancelled. `handle` lets Save write back to the same file. */
export async function openFile() {
  if (window.showOpenFilePicker) {
    const picked = await showOpenFilePicker({ types: TYPES }).catch(cancelled)
    if (!picked) return null
    return { text: await (await picked[0].getFile()).text(), handle: picked[0] }
  }
  return new Promise((resolve, reject) => {
    const input = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' })
    input.hidden = true
    // Safari can drop the change event of an input that is not in the page.
    document.body.append(input)
    input.onchange = () => {
      input.remove()
      input.files[0].text().then((text) => resolve({ text, handle: null }), reject)
    }
    input.oncancel = () => {
      input.remove()
      resolve(null)
    }
    input.click()
  })
}

/** Returns { handle } or null if cancelled. Browsers without file access download a copy instead. */
export async function saveFile(text, title, handle) {
  const name = `${title.trim().replace(/[\\/:*?"<>|]+/g, '-') || 'quiz'}.json`
  if (window.showSaveFilePicker) {
    handle ??= await showSaveFilePicker({ suggestedName: name, types: TYPES }).catch(cancelled)
    if (!handle) return null
    const writable = await handle.createWritable()
    await writable.write(text)
    await writable.close()
    return { handle }
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return { handle: null }
}

const MAX_SIDE = 1920

function dataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

/** Turn an image file into text that can live inside the quiz JSON, shrinking large photos. */
export async function embedImage(file) {
  if (!file.type.startsWith('image/')) throw new Error('That file is not an image.')
  // Redrawing would freeze animated GIFs and rasterise SVGs.
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') return dataUrl(file)

  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('This browser cannot read that image. Try a JPG or PNG.')
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  if (scale === 1 && file.size < 500_000) return dataUrl(file)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/webp', 0.85)
}
