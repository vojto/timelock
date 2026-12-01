import { useState } from "react"
import { send } from "../../shared/storage.ts"
import type { Request } from "../../shared/types.ts"

/*
 * Sends a request to the background worker and tracks how it goes,
 * so buttons can disable themselves while it runs and show an error if it fails.
 */

export function useAction() {
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = async (request: Request) => {
    setIsBusy(true)
    setError(null)
    try {
      await send(request)
    } catch (failure) {
      setError((failure as Error).message)
    }
    setIsBusy(false)
  }

  return { run, isBusy, error }
}
