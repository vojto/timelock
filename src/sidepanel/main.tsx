import { createRoot } from "react-dom/client"
import { App } from "./app.tsx"

/*
 * Entry point of the side panel. Loaded by sidepanel.html.
 */

createRoot(document.getElementById("root")!).render(<App />)
