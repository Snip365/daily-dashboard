const open = () => new Promise<IDBDatabase>((resolve, reject) => {
  const req = indexedDB.open('dashboard', 1)
  req.onupgradeneeded = () => req.result.createObjectStore('kv')
  req.onsuccess = () => resolve(req.result)
  req.onerror = () => reject(req.error)
})

/** Read, and optionally change, a value inside one transaction, so two open tabs can't overwrite each other. */
export async function access<T>(key: string, fallback: T, change?: (value: T) => T): Promise<T> {
  const db = await open()
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction('kv', change ? 'readwrite' : 'readonly')
    const store = tx.objectStore('kv')
    let result = fallback
    const req = store.get(key)
    req.onsuccess = () => {
      result = (req.result as T | undefined) ?? fallback
      if (change) { result = change(result); store.put(result, key) }
    }
    tx.oncomplete = () => { db.close(); resolve(result) }
    tx.onabort = () => { db.close(); reject(tx.error) }
  })
}
