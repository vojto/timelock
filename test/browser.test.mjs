import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { chromium } from "playwright"

/*
 * Runs the built extension in a real Chromium against a fake site on localhost.
 * Walks the whole story: lock the site, activate, start a session, end it,
 * and checks the login (a cookie and a local storage item) goes away and comes back.
 * Needs internet for drand. Saves screenshots to the folder given as the first argument.
 */

const shots = process.argv[2]

// The fake site logs you in with ?login, like a real site would after a password.
const server = createServer((request, response) => {
  const headers = { "Content-Type": "text/html" }
  if (request.url.includes("login")) headers["Set-Cookie"] = "auth=secret; HttpOnly; Max-Age=86400"
  const login = request.url.includes("login") ? `localStorage.setItem("theme", "dark")` : ""
  response.writeHead(200, headers).end(`<h1>Fake social site</h1><script>${login}</script>`)
}).listen(0)
const siteUrl = `http://localhost:${server.address().port}/`

const profile = await mkdtemp(join(tmpdir(), "timelock-test-"))
const browser = await chromium.launchPersistentContext(profile, {
  channel: "chromium",
  args: ["--disable-extensions-except=dist", "--load-extension=dist"],
})
const worker = browser.serviceWorkers()[0] ?? (await browser.waitForEvent("serviceworker"))
const extensionId = new URL(worker.url()).host

const site = await browser.newPage()
const panel = await browser.newPage()
await panel.setViewportSize({ width: 360, height: 640 })

const login = async () => ({
  cookie: (await browser.cookies(siteUrl)).find((cookie) => cookie.name === "auth")?.value,
  theme: await site.evaluate(() => localStorage.getItem("theme")),
})
const shoot = async (page, name) => shots && page.screenshot({ path: join(shots, `${name}.png`) })
const state = async () => (await panel.evaluate(() => chrome.storage.local.get("state"))).state

try {
  await site.goto(`${siteUrl}?login`)
  await site.goto(siteUrl)
  assert.deepEqual(await login(), { cookie: "secret", theme: "dark" })

  // Setup
  await panel.goto(`chrome-extension://${extensionId}/sidepanel.html`)
  await panel.getByText("No sites are locked yet.").waitFor()
  await shoot(panel, "1-setup-empty")
  await panel.evaluate(() => chrome.runtime.sendMessage({ type: "addSite", site: "localhost" }))
  await panel.getByText("localhost").waitFor()
  await shoot(panel, "2-setup-with-site")

  // Activate: logged out, session available
  await panel.getByRole("button", { name: "Activate" }).click()
  await panel.getByText("Session available").waitFor()
  await site.waitForLoadState()
  assert.deepEqual(await login(), { cookie: undefined, theme: null })
  await shoot(panel, "3-panel-available")
  await shoot(site, "4-site-available")

  // Start: logged in again
  await panel.getByRole("button", { name: "Start 15-minute session" }).click()
  await panel.getByText("left").waitFor()
  await site.waitForFunction(() => localStorage.getItem("theme") === "dark")
  await site.waitForTimeout(1000)
  assert.deepEqual(await login(), { cookie: "secret", theme: "dark" })
  await shoot(panel, "5-panel-running")
  await shoot(site, "6-site-running")

  // End: logged out, and the lock can't be opened early
  await site.evaluate(() => localStorage.setItem("theme", "light"))
  await panel.getByRole("button", { name: "End session now" }).click()
  await panel.getByText("Locked until").waitFor()
  await site.waitForLoadState()
  assert.deepEqual(await login(), { cookie: undefined, theme: null })
  await shoot(panel, "7-panel-locked")
  await shoot(site, "8-site-locked")

  // Even if someone edits the stored state to say "available", the blob stays shut.
  const locked = await state()
  await panel.evaluate((state) => chrome.storage.local.set({ state }), {
    ...locked,
    lockedUntil: 0,
  })
  await panel.getByRole("button", { name: "Start 15-minute session" }).click()
  await panel.getByText("Couldn't unlock").waitFor()
  assert.deepEqual(await login(), { cookie: undefined, theme: null })

  console.log("All browser checks passed")
} finally {
  await browser.close()
  server.close()
}
