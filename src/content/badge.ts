import { unlockedIcon } from "../shared/icons.ts"

/*
 * The tiny corner badge shown on a locked site while a session is running, like "11:42 left".
 * Used by content/index.ts. A constant reminder that the session will end.
 * Clicking it opens the side panel.
 */

export type Badge = {
  element: HTMLElement
  update: (text: string) => void
}

export function createBadge(): Badge {
  const element = document.createElement("button")
  element.className = "badge"
  element.title = "Timelock session. Click for details."
  element.innerHTML = `${unlockedIcon}<span></span>`
  element.addEventListener("click", () => chrome.runtime.sendMessage({ type: "openSidePanel" }))

  const label = element.querySelector("span")!
  return { element, update: (text) => (label.textContent = text) }
}
