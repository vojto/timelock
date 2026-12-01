import { lockedIcon, unlockedIcon } from "../../shared/icons.ts"

/*
 * The big lock at the top of the status screen. Open while a session is running.
 */

export function LockIcon({ isOpen }: { isOpen: boolean }) {
  const svg = isOpen ? unlockedIcon : lockedIcon
  return <div className="lock-icon" dangerouslySetInnerHTML={{ __html: svg }} />
}
