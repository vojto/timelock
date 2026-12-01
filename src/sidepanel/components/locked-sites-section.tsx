import { saveSettings } from "../../shared/storage.ts"
import type { Settings } from "../../shared/types.ts"
import { useAction } from "../hooks/use-action.ts"
import { useCurrentSite } from "../hooks/use-current-site.ts"
import { Button } from "../ui/button.tsx"
import { Section } from "../ui/section.tsx"

/*
 * The "Locked sites" part of setup: the list of sites, and a one-click button
 * to lock the site in the current tab.
 */

export function LockedSitesSection({ settings }: { settings: Settings }) {
  const currentSite = useCurrentSite()
  const { run, isBusy, error } = useAction()
  const canAddCurrentSite = currentSite !== null && !settings.sites.includes(currentSite)

  const removeSite = (site: string) => {
    saveSettings({ ...settings, sites: settings.sites.filter((other) => other !== site) })
  }

  return (
    <Section title="Locked sites">
      {settings.sites.length === 0 && <p className="muted">No sites are locked yet.</p>}
      <ul className="rows">
        {settings.sites.map((site) => (
          <li key={site}>
            <span>{site}</span>
            <Button variant="link" onClick={() => removeSite(site)}>
              Remove
            </Button>
          </li>
        ))}
      </ul>
      {canAddCurrentSite && (
        <Button disabled={isBusy} onClick={() => run({ type: "addSite", site: currentSite })}>
          Lock {currentSite}
        </Button>
      )}
      {error && <p className="error">{error}</p>}
    </Section>
  )
}
