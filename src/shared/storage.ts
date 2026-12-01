import { defaultSettings, defaultState } from "./types.ts"
import type { Request, Response, Settings, State, StorageItems } from "./types.ts"

/*
 * Reads and writes what the extension keeps in chrome.storage.local.
 * Every part of the extension goes through here, and listens here for changes,
 * which is how the side panel and the on-site screens stay in sync.
 *
 * Three kinds of keys: "settings", "state", and one "localStorage:<origin>" key per origin
 * holding a site's local storage while a session is running.
 */

export type Store = { settings: Settings; state: State }

export async function loadStore(): Promise<Store> {
  const saved = await chrome.storage.local.get(["settings", "state"])
  return {
    settings: { ...defaultSettings, ...(saved.settings as Partial<Settings>) },
    state: { ...defaultState, ...(saved.state as Partial<State>) },
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  await chrome.storage.local.set({ settings })
}

export async function saveState(state: State): Promise<void> {
  await chrome.storage.local.set({ state })
}

/** Calls `onChange` with the fresh store whenever settings or state change. */
export function watchStore(onChange: (store: Store) => void): () => void {
  const listener = (changes: Record<string, chrome.storage.StorageChange>) => {
    if (changes.settings || changes.state) loadStore().then(onChange)
  }
  chrome.storage.local.onChanged.addListener(listener)
  return () => chrome.storage.local.onChanged.removeListener(listener)
}

/** Asks the background worker to do something. Throws with its message if it fails. */
export async function send(request: Request): Promise<void> {
  const response: Response = await chrome.runtime.sendMessage(request)
  if (response?.error) throw new Error(response.error)
}

// MARK: - Local storage of open sites

const localStoragePrefix = "localStorage:"

export async function loadLocalStorage(origin: string): Promise<StorageItems> {
  const key = localStoragePrefix + origin
  return ((await chrome.storage.local.get(key))[key] as StorageItems) ?? {}
}

export async function saveLocalStorage(origin: string, items: StorageItems): Promise<void> {
  await chrome.storage.local.set({ [localStoragePrefix + origin]: items })
}

/** Every saved origin with its items. */
export async function loadAllLocalStorage(): Promise<Record<string, StorageItems>> {
  const everything = await chrome.storage.local.get(null)
  const entries = Object.entries(everything)
    .filter(([key]) => key.startsWith(localStoragePrefix))
    .map(([key, items]) => [key.slice(localStoragePrefix.length), items as StorageItems])
  return Object.fromEntries(entries)
}

export async function removeLocalStorage(origins: string[]): Promise<void> {
  await chrome.storage.local.remove(origins.map((origin) => localStoragePrefix + origin))
}
