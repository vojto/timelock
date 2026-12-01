import { context } from "esbuild"
import { cp, rm } from "node:fs/promises"

/*
 * Builds the extension into dist/, which is the folder you load in Chrome.
 * Bundles the three entry points (background, content script, side panel)
 * and copies the static files from public/. Pass --watch to rebuild on changes.
 */

const isWatching = process.argv.includes("--watch")

await rm("dist", { recursive: true, force: true })
await cp("public", "dist", { recursive: true })

const builder = await context({
  entryPoints: {
    background: "src/background/index.ts",
    content: "src/content/index.ts",
    sidepanel: "src/sidepanel/main.tsx",
  },
  outdir: "dist",
  bundle: true,
  format: "iife",
  target: "chrome120",
  minify: !isWatching,
  define: {
    "process.env.NODE_ENV": isWatching ? '"development"' : '"production"',
    // tlock-js looks for `window` to find the browser's crypto. The background worker has none.
    window: "globalThis",
  },
  logLevel: "info",
})

if (isWatching) {
  await builder.watch()
} else {
  await builder.rebuild()
  await builder.dispose()
}
