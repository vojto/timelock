import { useEffect, useState } from "react"

/*
 * The current time, refreshed every second. Keeps countdowns and "Locked until" fresh.
 */

export function useNow(): number {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const ticker = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(ticker)
  }, [])

  return now
}
