/*
 * The shapes of everything the extension stores and sends around.
 * Used by the background worker, the side panel and the content script.
 * Settings are what the user edits. State is what the background worker keeps about the lock.
 */

export type Settings = {
  /** Hostnames without "www.", like "x.com". */
  sites: string[]
  /** Times of day as "HH:MM". Each one opens a new window with one session. */
  resetTimes: string[]
  sessionMinutes: number
}

/** One site's saved login, readable only once drand publishes `round`. */
export type LockedBlob = {
  round: number
  ciphertext: string
}

export type Session = {
  endsAt: number
  /** Set when the session starts: the reset time that follows it. */
  lockUntil: number
}

export type State = {
  /** False until the user presses Activate. */
  isActive: boolean
  /** When the blobs open, in epoch ms. In the past means a session is available. */
  lockedUntil: number
  session: Session | null
  blobs: Record<string, LockedBlob>
}

/** A site's login as it sits in the browser. This is what gets encrypted. */
export type SiteData = {
  cookies: chrome.cookies.Cookie[]
  /** Local storage items per origin, like "https://x.com". */
  localStorage: Record<string, StorageItems>
}

export type StorageItems = Record<string, string>

/** Sent to the background worker by the side panel and the content script. */
export type Request =
  | { type: "activate" }
  | { type: "startSession" }
  | { type: "endSession" }
  | { type: "addSite"; site: string }
  | { type: "openSidePanel" }

export type Response = { error?: string }

export const defaultSettings: Settings = {
  sites: [],
  resetTimes: ["08:00", "12:00"],
  sessionMinutes: 15,
}

export const defaultState: State = {
  isActive: false,
  lockedUntil: 0,
  session: null,
  blobs: {},
}
