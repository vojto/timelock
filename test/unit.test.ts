import assert from "node:assert/strict"
import { test } from "node:test"
import { lock, unlock } from "../src/background/timelock.ts"
import { countdownText, nextResetAfter } from "../src/shared/schedule.ts"
import { findSite } from "../src/shared/sites.ts"
import { getStatus } from "../src/shared/status.ts"
import { defaultState } from "../src/shared/types.ts"

/*
 * Quick checks of the parts that don't need a browser: schedule math, site matching,
 * the status rules, and a real lock and unlock through drand (needs internet).
 */

const at = (time: string) => new Date(`2026-12-01T${time}:00`).getTime()

test("next reset is the first reset time after now", () => {
  const resetTimes = ["08:00", "12:00"]
  assert.equal(nextResetAfter(at("07:00"), resetTimes), at("08:00"))
  assert.equal(nextResetAfter(at("08:00"), resetTimes), at("12:00"))
  assert.equal(nextResetAfter(at("13:00"), resetTimes), at("08:00") + 24 * 60 * 60 * 1000)
})

test("countdown rounds up", () => {
  assert.equal(countdownText(11 * 60_000 + 41_500), "11:42")
  assert.equal(countdownText(-5), "0:00")
})

test("a site covers its subdomains but not lookalikes", () => {
  assert.equal(findSite("https://www.x.com/home", ["x.com"]), "x.com")
  assert.equal(findSite("https://mobile.x.com/", ["x.com"]), "x.com")
  assert.equal(findSite("https://notx.com/", ["x.com"]), null)
  assert.equal(findSite("chrome://extensions", ["x.com"]), null)
})

test("status follows the stored state and the clock", () => {
  const state = { ...defaultState, isActive: true, lockedUntil: 1000 }
  assert.equal(getStatus(defaultState, 0).kind, "setup")
  assert.equal(getStatus(state, 999).kind, "locked")
  assert.equal(getStatus(state, 1000).kind, "available")
  assert.equal(getStatus({ ...state, session: { endsAt: 5, lockUntil: 9 } }, 0).kind, "running")
})

test("data locked to now opens right away, data locked to later does not", async () => {
  const data = { cookies: [], localStorage: { "https://x.com": { theme: "dark" } } }

  const openBlob = await lock(data, Date.now())
  assert.deepEqual(await unlock(openBlob), data)

  const closedBlob = await lock(data, Date.now() + 60 * 60 * 1000)
  await assert.rejects(unlock(closedBlob))
})
