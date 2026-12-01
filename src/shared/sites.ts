/*
 * Helpers for matching web addresses to locked sites.
 * A site is a hostname without "www.", like "x.com". It covers its subdomains too.
 */

/** "https://www.x.com/home" becomes "x.com". Null for pages that aren't websites. */
export function siteFromUrl(url: string | undefined): string | null {
  if (!url || !/^https?:/.test(url)) return null
  return new URL(url).hostname.replace(/^www\./, "")
}

export function isUrlOnSite(url: string | undefined, site: string): boolean {
  const host = siteFromUrl(url)
  return host !== null && (host === site || host.endsWith(`.${site}`))
}

/** The site from `sites` that `url` belongs to, if any. */
export function findSite(url: string | undefined, sites: string[]): string | null {
  return sites.find((site) => isUrlOnSite(url, site)) ?? null
}
