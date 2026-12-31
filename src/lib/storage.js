// IndexedDB rather than localStorage: quizzes with images easily pass localStorage's 5 MB limit.
const STORE = 'session'
let opening

function db() {
  opening ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('quiz-board', 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  return opening
}

async function run(mode, action) {
  const tx = (await db()).transaction(STORE, mode)
  const request = action(tx.objectStore(STORE))
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve(request.result)
    tx.onabort = tx.onerror = () => reject(tx.error)
  })
}

export const load = () => run('readonly', (store) => store.get('current'))
export const store = (value) => run('readwrite', (s) => s.put(value, 'current'))
