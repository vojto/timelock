/*
 * Time helpers for the schedule: finding the next reset time and formatting clock texts.
 * Used by the background worker to decide how long to lock, and by both UIs for labels.
 */

/** The first reset time after `now`, in epoch ms. `resetTimes` are "HH:MM" in local time. */
export function nextResetAfter(now: number, resetTimes: string[]): number {
  const candidates = [0, 1].flatMap((dayOffset) =>
    resetTimes.map((time) => {
      const [hours, minutes] = time.split(":").map(Number)
      const date = new Date(now)
      date.setDate(date.getDate() + dayOffset)
      date.setHours(hours, minutes, 0, 0)
      return date.getTime()
    }),
  )
  return Math.min(...candidates.filter((candidate) => candidate > now))
}

/** Just the time of day, like "12:00". */
export function timeText(time: number): string {
  return new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

/** Minutes and seconds like "11:42", rounded up so it reaches "0:00" only at the very end. */
export function countdownText(milliseconds: number): string {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000))
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}
