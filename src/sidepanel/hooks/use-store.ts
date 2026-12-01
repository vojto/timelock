import { useEffect, useState } from "react"
import { loadStore, watchStore } from "../../shared/storage.ts"
import type { Store } from "../../shared/storage.ts"

/*
 * Gives a component the stored settings and state, and re-renders it when they change.
 * Null until the first load finishes.
 */

export function useStore(): Store | null {
  const [store, setStore] = useState<Store | null>(null)

  useEffect(() => {
    loadStore().then(setStore)
    return watchStore(setStore)
  }, [])

  return store
}
