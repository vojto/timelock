import { lockedIcon } from "../shared/icons.ts"
import { startButtonText, statusText } from "../shared/status.ts"
import type { Status } from "../shared/status.ts"
import { send } from "../shared/storage.ts"
import type { Settings } from "../shared/types.ts"

/*
 * The full-page screen shown on a locked site instead of its logged-out page.
 * Used by content/index.ts. Says the same as the side panel: "Locked until 12:00",
 * or "Session available" with a Start button.
 */

export type LockedScreen = {
  element: HTMLElement
  update: (status: Status, settings: Settings) => void
}

export function createLockedScreen(site: string): LockedScreen {
  const element = document.createElement("div")
  element.className = "screen"
  element.innerHTML = `
    <div class="icon">${lockedIcon}</div>
    <h1></h1>
    <p class="site"></p>
    <button></button>
    <p class="error" hidden></p>
  `
  const title = element.querySelector("h1")!
  const button = element.querySelector("button")!
  const error = element.querySelector<HTMLElement>(".error")!
  element.querySelector(".site")!.textContent = `${site} is locked by Timelock.`

  button.addEventListener("click", async () => {
    button.disabled = true
    error.hidden = true
    try {
      await send({ type: "startSession" })
    } catch (failure) {
      error.textContent = (failure as Error).message
      error.hidden = false
    }
    button.disabled = false
  })

  const update = (status: Status, settings: Settings) => {
    title.textContent = statusText(status, Date.now())
    button.textContent = startButtonText(settings)
    button.hidden = status.kind !== "available"
  }

  return { element, update }
}
