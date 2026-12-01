import { useEffect, useState } from "react"
import { siteFromUrl } from "../../shared/sites.ts"

/*
 * The site in the tab the user is looking at, like "x.com". Null if it isn't a website.
 * Used by setup for the one-click "Lock x.com" button. Follows tab switches and navigation.
 */

export function useCurrentSite(): string | null {
  const [site, setSite] = useState<string | null>(null)

  useEffect(() => {
    const refresh = async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      setSite(siteFromUrl(tab?.url))
    }
    refresh()
    chrome.tabs.onActivated.addListener(refresh)
    chrome.tabs.onUpdated.addListener(refresh)
    return () => {
      chrome.tabs.onActivated.removeListener(refresh)
      chrome.tabs.onUpdated.removeListener(refresh)
    }
  }, [])

  return site
}
