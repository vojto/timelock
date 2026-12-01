import { nextResetAfter } from "../shared/schedule.ts"
import { getStatus } from "../shared/status.ts"
import { loadStore, saveSettings, saveState } from "../shared/storage.ts"
import type { LockedBlob } from "../shared/types.ts"
import { captureSite, reloadTabs, restoreSite, wipeSite } from "./site-data.ts"
import { lock, unlock } from "./timelock.ts"

/*
 * The rules of the lock: activating, starting a session and ending one.
 * Used by background/index.ts, which calls these one at a time.
 *
 * Outside a session, every locked site is logged out and its login sits encrypted in
 * state.blobs. The blobs open at state.lockedUntil. If that is in the past, a session is
 * available, and Start decrypts the blobs and puts the logins back. Ending a session saves
 * the logins fresh, locks them until the next reset time, and logs the sites out again.
 */

export const endAlarm = "endSession"

// MARK: - Activating

/** Locks all sites for the first time. A session is available right away. */
export async function activate(): Promise<void> {
  const { settings, state } = await loadStore()
  if (state.isActive) return

  const lockedUntil = Date.now()
  const blobs = await lockSites(settings.sites, lockedUntil)
  await saveState({ ...state, isActive: true, lockedUntil, blobs })
  await logOut(settings.sites)
}

/** Adds a site to the settings. If the lock is on, the site is locked straight away. */
export async function addSite(site: string): Promise<void> {
  const { settings, state } = await loadStore()
  if (settings.sites.includes(site)) return
  await saveSettings({ ...settings, sites: [...settings.sites, site] })

  // During a session the site just stays open. It gets locked when the session ends.
  // A site that was removed and added back still has its login in a blob, so that one is kept.
  if (!state.isActive || state.session || state.blobs[site]) return

  const blobs = await lockSites([site], state.lockedUntil)
  await saveState({ ...state, blobs: { ...state.blobs, ...blobs } })
  await logOut([site])
}

// MARK: - Sessions

/** Needs internet, to fetch the keys that open the blobs. */
export async function startSession(): Promise<void> {
  const { settings, state } = await loadStore()
  if (getStatus(state, Date.now()).kind !== "available") return

  // Open everything first, so a failure leaves the lock untouched.
  const sites = Object.keys(state.blobs)
  const logins = await Promise.all(sites.map((site) => unlock(state.blobs[site]))).catch(() => {
    throw new Error("Couldn't unlock. Check your internet connection and try again.")
  })

  for (const [index, site] of sites.entries()) {
    await wipeSite(site)
    await restoreSite(logins[index])
  }

  const now = Date.now()
  const endsAt = now + settings.sessionMinutes * 60_000
  const lockUntil = nextResetAfter(now, settings.resetTimes)
  await saveState({ ...state, session: { endsAt, lockUntil } })

  // Repeats every minute until the session is really ended, in case ending fails once.
  await chrome.alarms.create(endAlarm, { when: endsAt, periodInMinutes: 1 })
  await reloadTabs(sites)
}

export async function endSession(): Promise<void> {
  const { settings, state } = await loadStore()
  if (!state.session) return

  const lockedUntil = state.session.lockUntil
  const blobs = await lockSites(settings.sites, lockedUntil)
  await saveState({ ...state, session: null, lockedUntil, blobs })
  await logOut(settings.sites)
  await chrome.alarms.clear(endAlarm)
}

/** For the alarm and browser startup: ends the session if its time is up. */
export async function endSessionIfOver(): Promise<void> {
  const { state } = await loadStore()
  if (state.session && Date.now() >= state.session.endsAt) await endSession()
}

// MARK: - Helpers

/** Saves each site's current login into a blob that opens at `time`. Leaves the browser as is. */
async function lockSites(sites: string[], time: number): Promise<Record<string, LockedBlob>> {
  const blobs = await Promise.all(sites.map(async (site) => lock(await captureSite(site), time)))
  return Object.fromEntries(sites.map((site, index) => [site, blobs[index]]))
}

/** Wipes the sites and flips their open tabs to the locked screen. */
async function logOut(sites: string[]): Promise<void> {
  await Promise.all(sites.map(wipeSite))
  await reloadTabs(sites)
}
