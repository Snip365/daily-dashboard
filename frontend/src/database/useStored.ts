import { useCallback, useEffect, useState } from 'react'
import { access } from './db'

const none: never[] = []

/** A stored list that stays in sync across open tabs. */
export function useStored<T>(key: string, initial: T[] = none as T[]) {
  const [items, setItems] = useState<T[] | null>(null)
  const [error, setError] = useState('')
  const fail = () => setError('Browser storage failed, so your last change may not be saved. Reload and check.')
  const load = useCallback(() => { access<T[]>(key, initial).then(setItems, fail) }, [key, initial])

  useEffect(() => {
    load()
    const channel = new BroadcastChannel(key)
    channel.onmessage = load
    return () => channel.close()
  }, [key, load])

  const update = (change: (items: T[]) => T[]) => {
    access<T[]>(key, initial, change).then(next => {
      setItems(next)
      const channel = new BroadcastChannel(key)
      channel.postMessage('changed')
      channel.close()
    }, fail)
  }
  return { items, error, update }
}
