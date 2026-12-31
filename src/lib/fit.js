/**
 * Attachment: sets the largest font size at which the element's first child fits inside it.
 * `text` is only taken so the attachment re-runs when the text changes.
 */
export const fit = (text, maxShare = 0.13) => (box) => {
  const child = box.firstElementChild
  const resize = () => {
    let low = 16
    let high = Math.max(low + 1, Math.round(innerHeight * maxShare))
    while (high - low > 1) {
      const size = (low + high) >> 1
      box.style.fontSize = `${size}px`
      const fits =
        child.offsetHeight <= box.clientHeight &&
        // offsetWidth too: it ignores entries that are mid-animation.
        Math.max(child.offsetWidth, child.scrollWidth) <= box.clientWidth
      if (fits) low = size
      else high = size
    }
    box.style.fontSize = `${low}px`
  }
  const observer = new ResizeObserver(resize)
  observer.observe(box)
  document.fonts.ready.then(resize)
  return () => observer.disconnect()
}
