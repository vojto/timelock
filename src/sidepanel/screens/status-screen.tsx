import { getStatus, startButtonText, statusText } from "../../shared/status.ts"
import type { Store } from "../../shared/storage.ts"
import { LockIcon } from "../components/lock-icon.tsx"
import { useAction } from "../hooks/use-action.ts"
import { useNow } from "../hooks/use-now.ts"
import { Button } from "../ui/button.tsx"

/*
 * What the panel shows once the lock is active: "Session available" with a Start button,
 * "Locked until 12:00", or a live countdown with "End session now".
 */

export function StatusScreen({ store, onEdit }: { store: Store; onEdit: () => void }) {
  const now = useNow()
  const { run, isBusy, error } = useAction()
  const status = getStatus(store.state, now)

  return (
    <main className="screen status">
      <LockIcon isOpen={status.kind === "running"} />
      <h1>{statusText(status, now)}</h1>

      {status.kind === "available" && (
        <Button variant="primary" disabled={isBusy} onClick={() => run({ type: "startSession" })}>
          {startButtonText(store.settings)}
        </Button>
      )}
      {status.kind === "running" && (
        <Button disabled={isBusy} onClick={() => run({ type: "endSession" })}>
          End session now
        </Button>
      )}
      {error && <p className="error">{error}</p>}

      <Button variant="link" onClick={onEdit}>
        Edit settings
      </Button>
    </main>
  )
}
