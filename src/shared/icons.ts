/*
 * The lock icons as SVG text, so the side panel and the on-site screens draw the same ones.
 */

const frame = `xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`
const body = `<rect x="4" y="11" width="16" height="10" rx="2"/>`

export const lockedIcon = `<svg ${frame}>${body}<path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`
export const unlockedIcon = `<svg ${frame}>${body}<path d="M8 11V7a4 4 0 0 1 7.5-2"/></svg>`
