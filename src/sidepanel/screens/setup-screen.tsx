import type { Store } from "../../shared/storage.ts"
import { LockedSitesSection } from "../components/locked-sites-section.tsx"
import { ScheduleSection } from "../components/schedule-section.tsx"
import { useAction } from "../hooks/use-action.ts"
import { Button } from "../ui/button.tsx"

/*
 * Where the user picks the sites to lock and the schedule.
 * Before activation it ends with the Activate button. After that it is reached through
 * "Edit settings", and changes only count from the next session on.
 */

export function SetupScreen({ store, onDone }: { store: Store; onDone: () => void }) {
  const { settings, state } = store
  const { run, isBusy, error } = useAction()

  return (
    <main className="screen">
      <h1>Timelock</h1>
      <LockedSitesSection settings={settings} />
      <ScheduleSection settings={settings} />

      {state.isActive ? (
        <footer>
          <p className="muted">
            Changes never open the current lock. They apply from the next one.
          </p>
          <Button variant="primary" onClick={onDone}>
            Done
          </Button>
        </footer>
      ) : (
        <footer>
          <p className="muted">Activating logs you out of these sites right away.</p>
          <Button
            variant="primary"
            disabled={isBusy || settings.sites.length === 0}
            onClick={() => run({ type: "activate" })}
          >
            Activate
          </Button>
          {error && <p className="error">{error}</p>}
        </footer>
      )}
    </main>
  )
}
