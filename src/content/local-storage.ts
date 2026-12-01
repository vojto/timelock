import { loadLocalStorage } from "../shared/storage.ts"
import type { Session, StorageItems } from "../shared/types.ts"

/*
 * Reads and restores this page's local storage. Used by content/index.ts.
 * Only a page of the site can touch the site's local storage, which is why this lives here
 * and not in the background worker.
 *
 * When a session starts, the background worker saves the unlocked items in extension storage.
 * The first page load of each origin writes them into the real local storage and reloads once,
 * so the site starts up with them in place. A marker item remembers that this was done.
 */

const marker = "__timelockSession"

/** True once this page's local storage is the session's real one, and so worth saving. */
export let isRestored = false
let isRestoring = false

/** Everything in this page's local storage, minus our marker. */
export function readItems(): StorageItems {
  const { [marker]: _, ...items } = { ...localStorage }
  return items
}

export async function restoreOnce(session: Session): Promise<void> {
  if (isRestored || isRestoring) return
  const sessionId = String(session.endsAt)
  if (localStorage.getItem(marker) === sessionId) {
    isRestored = true
    return
  }

  isRestoring = true
  const items = await loadLocalStorage(location.origin)
  for (const [key, value] of Object.entries(items)) localStorage.setItem(key, value)
  localStorage.setItem(marker, sessionId)

  if (Object.keys(items).length > 0) location.reload()
  else isRestored = true
}
