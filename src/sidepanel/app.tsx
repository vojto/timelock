import { useState } from "react"
import { useStore } from "./hooks/use-store.ts"
import { SetupScreen } from "./screens/setup-screen.tsx"
import { StatusScreen } from "./screens/status-screen.tsx"

/*
 * The side panel's root. Shows setup until the lock is activated, then the status,
 * with a way back to setup through "Edit settings".
 */

export function App() {
  const store = useStore()
  const [isEditing, setIsEditing] = useState(false)

  if (!store) return null

  if (!store.state.isActive || isEditing) {
    return <SetupScreen store={store} onDone={() => setIsEditing(false)} />
  }
  return <StatusScreen store={store} onEdit={() => setIsEditing(true)} />
}
