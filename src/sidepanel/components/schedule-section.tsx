import { saveSettings } from "../../shared/storage.ts"
import type { Settings } from "../../shared/types.ts"
import { Button } from "../ui/button.tsx"
import { Section } from "../ui/section.tsx"

/*
 * The "Schedule" part of setup: the reset times and how long a session lasts.
 * Each reset time grants one session. There is always at least one reset time.
 */

export function ScheduleSection({ settings }: { settings: Settings }) {
  const { resetTimes } = settings
  const saveTimes = (times: string[]) => saveSettings({ ...settings, resetTimes: times })

  const changeTime = (index: number, time: string) => {
    if (time) saveTimes(resetTimes.map((other, at) => (at === index ? time : other)))
  }
  const changeMinutes = (minutes: number) => {
    if (minutes >= 1) saveSettings({ ...settings, sessionMinutes: Math.round(minutes) })
  }

  return (
    <Section title="Schedule">
      <p className="muted">You get one session after each reset time.</p>
      <ul className="rows">
        {resetTimes.map((time, index) => (
          <li key={index}>
            <input
              type="time"
              value={time}
              onChange={(event) => changeTime(index, event.target.value)}
            />
            {resetTimes.length > 1 && (
              <Button
                variant="link"
                onClick={() => saveTimes(resetTimes.filter((_, at) => at !== index))}
              >
                Remove
              </Button>
            )}
          </li>
        ))}
      </ul>
      <Button onClick={() => saveTimes([...resetTimes, "18:00"])}>Add reset time</Button>

      <label className="field">
        Session length
        <span>
          <input
            type="number"
            min={1}
            value={settings.sessionMinutes}
            onChange={(event) => changeMinutes(event.target.valueAsNumber)}
          />{" "}
          minutes
        </span>
      </label>
    </Section>
  )
}
