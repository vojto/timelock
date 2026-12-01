import { isUrlOnSite } from "../shared/sites.ts"
import { loadAllLocalStorage, removeLocalStorage, saveLocalStorage } from "../shared/storage.ts"
import type { SiteData, StorageItems } from "../shared/types.ts"

/*
 * Moves a site's login in and out of the browser. Used by locker.ts.
 * Capture reads it, wipe deletes it (which logs the site out), restore puts it back.
 *
 * Cookies go through chrome.cookies. Local storage can only be touched from a page of the site,
 * so the content script does that part: it hands over snapshots, and during a session
 * it writes saved items back when a page loads (see content/local-storage.ts).
 */

// MARK: - Capture, wipe, restore

export async function captureSite(site: string): Promise<SiteData> {
  const cookies = await chrome.cookies.getAll({ domain: site })
  return { cookies, localStorage: await captureLocalStorage(site) }
}

/** Logs the site out: removes its cookies, local storage and IndexedDB. */
export async function wipeSite(site: string): Promise<void> {
  const cookies = await chrome.cookies.getAll({ domain: site })
  await Promise.all(
    cookies.map((cookie) =>
      chrome.cookies.remove({ url: cookieUrl(cookie), name: cookie.name, storeId: cookie.storeId }),
    ),
  )

  const saved = await savedLocalStorage(site)
  await removeLocalStorage(Object.keys(saved))

  const tabs = await tabsOnSite(site)
  const origins = new Set([
    `https://${site}`,
    `https://www.${site}`,
    ...cookies.map((cookie) => new URL(cookieUrl(cookie)).origin),
    ...Object.keys(saved),
    ...tabs.map((tab) => new URL(tab.url!).origin),
  ])
  await chrome.browsingData.remove(
    { origins: [...origins] as [string, ...string[]] },
    { localStorage: true, indexedDB: true },
  )
}

/** Puts cookies back now. Local storage is handed to the content script for the next page load. */
export async function restoreSite(data: SiteData): Promise<void> {
  await Promise.all(data.cookies.map(restoreCookie))
  await Promise.all(
    Object.entries(data.localStorage).map(([origin, items]) => saveLocalStorage(origin, items)),
  )
}

export async function reloadTabs(sites: string[]): Promise<void> {
  const tabs = await Promise.all(sites.map(tabsOnSite))
  await Promise.all(tabs.flat().map((tab) => chrome.tabs.reload(tab.id!)))
}

// MARK: - Cookies

async function restoreCookie(cookie: chrome.cookies.Cookie): Promise<void> {
  await chrome.cookies.set({
    url: cookieUrl(cookie),
    name: cookie.name,
    value: cookie.value,
    domain: cookie.hostOnly ? undefined : cookie.domain,
    path: cookie.path,
    secure: cookie.secure,
    httpOnly: cookie.httpOnly,
    sameSite: cookie.sameSite,
    expirationDate: cookie.expirationDate,
    storeId: cookie.storeId,
  })
}

/** The address chrome.cookies wants for setting or removing a cookie. */
function cookieUrl(cookie: chrome.cookies.Cookie): string {
  const host = cookie.domain.replace(/^\./, "")
  return `${cookie.secure ? "https" : "http"}://${host}${cookie.path}`
}

// MARK: - Local storage

/** Fresh snapshots from open tabs, on top of what pages saved earlier in the session. */
async function captureLocalStorage(site: string): Promise<Record<string, StorageItems>> {
  const tabs = await tabsOnSite(site)
  const snapshots = await Promise.all(
    tabs.map(async (tab) => {
      const items = await chrome.tabs
        .sendMessage(tab.id!, { type: "getLocalStorage" })
        .catch(() => null)
      return items ? [[new URL(tab.url!).origin, items as StorageItems]] : []
    }),
  )
  return { ...(await savedLocalStorage(site)), ...Object.fromEntries(snapshots.flat()) }
}

async function savedLocalStorage(site: string): Promise<Record<string, StorageItems>> {
  const all = await loadAllLocalStorage()
  return Object.fromEntries(Object.entries(all).filter(([origin]) => isUrlOnSite(origin, site)))
}

// MARK: - Tabs

async function tabsOnSite(site: string): Promise<chrome.tabs.Tab[]> {
  const tabs = await chrome.tabs.query({})
  return tabs.filter((tab) => isUrlOnSite(tab.url, site))
}
