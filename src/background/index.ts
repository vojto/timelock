import type { Request, Response } from "../shared/types.ts"
import {
  activate,
  addSite,
  endAlarm,
  endSession,
  endSessionIfOver,
  startSession,
} from "./locker.ts"

/*
 * The extension's background worker. It wires browser events to the lock rules in locker.ts:
 * button presses from the side panel and the on-site screens, and the alarm that ends a session.
 * Chrome can shut this worker down at any time, so nothing is kept in memory between events.
 */

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })

chrome.runtime.onMessage.addListener((request: Request, sender, respond) => {
  // Opening the side panel only works right inside the click, so it can't wait in line.
  if (request.type === "openSidePanel") {
    chrome.sidePanel.open({ tabId: sender.tab!.id! })
    return
  }

  oneAtATime(() => handle(request))
    .then((): Response => ({}))
    .catch((error): Response => ({ error: String(error.message ?? error) }))
    .then(respond)
  return true
})

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === endAlarm) oneAtATime(endSessionIfOver)
})

chrome.runtime.onStartup.addListener(() => oneAtATime(endSessionIfOver))

async function handle(request: Request): Promise<void> {
  if (request.type === "activate") await activate()
  if (request.type === "startSession") await startSession()
  if (request.type === "endSession") await endSession()
  if (request.type === "addSite") await addSite(request.site)
}

// MARK: - Queue

let lastAction: Promise<unknown> = Promise.resolve()

/** Runs actions strictly one after another, so two button presses can't trip over each other. */
function oneAtATime<Result>(action: () => Promise<Result>): Promise<Result> {
  const result = lastAction.then(action, action)
  lastAction = result.catch(() => {})
  return result
}
