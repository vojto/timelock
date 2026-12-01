import { countdownText, timeText } from "./schedule.ts"
import type { Settings, State } from "./types.ts"

/*
 * Turns the stored state into the one thing the user cares about: what can I do right now?
 * Used by the side panel and the on-site screens, so both always say the same thing.
 * Nothing is stored when a reset time passes. The status just flips because the clock moved.
 */

export type Status =
  | { kind: "setup" }
  | { kind: "available" }
  | { kind: "locked"; until: number }
  | { kind: "running"; endsAt: number }

export function getStatus(state: State, now: number): Status {
  if (!state.isActive) return { kind: "setup" }
  if (state.session) return { kind: "running", endsAt: state.session.endsAt }
  if (now < state.lockedUntil) return { kind: "locked", until: state.lockedUntil }
  return { kind: "available" }
}

/** The headline, like "Locked until 12:00" or "11:42 left". */
export function statusText(status: Status, now: number): string {
  if (status.kind === "locked") return `Locked until ${timeText(status.until)}`
  if (status.kind === "running") return `${countdownText(status.endsAt - now)} left`
  if (status.kind === "available") return "Session available"
  return "Not set up"
}

export function startButtonText(settings: Settings): string {
  return `Start ${settings.sessionMinutes}-minute session`
}
