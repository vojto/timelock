import { findSite } from "../shared/sites.ts"
import { getStatus, statusText } from "../shared/status.ts"
import { loadStore, saveLocalStorage, watchStore } from "../shared/storage.ts"
import type { Store } from "../shared/storage.ts"
import { createBadge } from "./badge.ts"
import type { Badge } from "./badge.ts"
import { isRestored, readItems, restoreOnce } from "./local-storage.ts"
import { createLockedScreen } from "./locked-screen.ts"
import type { LockedScreen } from "./locked-screen.ts"
import { styles } from "./styles.ts"

/*
 * Runs on every page, but only does something on locked sites.
 * While the site is locked it covers the page with the locked screen.
 * While a session is running it shows the small countdown badge and looks after the
 * site's local storage (see local-storage.ts).
 * It reads the same stored state as the side panel, so the two always agree.
 */

let store: Store
let host: HTMLElement | null = null
let lockedScreen: LockedScreen | null = null
let badge: Badge | null = null
let ticker: number | undefined

// MARK: - Lifecycle

async function main() {
  store = await loadStore()
  render()
  watchStore((fresh) => {
    store = fresh
    render()
  })

  chrome.runtime.onMessage.addListener((message, _sender, respond) => {
    if (message.type === "getLocalStorage") respond(isSaveable() ? readItems() : null)
  })

  // Keeps a copy in case this is the last open page of the site when the session ends.
  window.addEventListener("pagehide", () => {
    if (store.state.session && isOnOpenSite() && isRestored) {
      saveLocalStorage(location.origin, readItems())
    }
  })
}

// MARK: - Rendering

function render() {
  const status = getStatus(store.state, Date.now())

  if (status.kind === "running" && isOnOpenSite()) {
    restoreOnce(store.state.session!)
    showBadge(statusText(status, Date.now()))
  } else if (status.kind === "locked" || status.kind === "available") {
    const site = findSite(location.href, Object.keys(store.state.blobs))
    if (site) showLockedScreen(site).update(status, store.settings)
    else clear()
  } else {
    clear()
  }
}

function showLockedScreen(site: string): LockedScreen {
  if (!lockedScreen) {
    // Stops the site's logged-out page from loading any further underneath.
    window.stop()
    clear()
    lockedScreen = createLockedScreen(site)
    mount(lockedScreen.element)
  }
  return lockedScreen
}

function showBadge(text: string) {
  if (!badge) {
    clear()
    badge = createBadge()
    mount(badge.element)
  }
  badge.update(text)
}

/** Puts `element` on the page and keeps it fresh every second. */
function mount(element: HTMLElement) {
  host = document.createElement("div")
  const shadow = host.attachShadow({ mode: "closed" })
  shadow.innerHTML = `<style>${styles}</style>`
  shadow.append(element)
  document.documentElement.append(host)
  ticker = window.setInterval(render, 1000)
}

function clear() {
  if (!host) return
  window.clearInterval(ticker)
  host.remove()
  host = null
  lockedScreen = null
  badge = null
}

// MARK: - Helpers

/** During a session: is this page on one of the sites the session opened? */
function isOnOpenSite(): boolean {
  return findSite(location.href, store.settings.sites) !== null
}

/** Outside a session the page's local storage is saved as is. During one, only once it's restored. */
function isSaveable(): boolean {
  return !store.state.session || isRestored
}

main()
