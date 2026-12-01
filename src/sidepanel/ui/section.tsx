import type { ReactNode } from "react"

/*
 * A titled block of the setup screen, like "Locked sites" or "Schedule".
 */

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="section">
      <h2>{title}</h2>
      {children}
    </section>
  )
}
