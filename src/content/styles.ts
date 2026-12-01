/*
 * The look of the on-site locked screen and the session badge.
 * Kept as text because it goes inside a shadow root, where the site's own styles can't reach.
 */

export const styles = `
  :host {
    all: initial;
    --background: #ffffff;
    --text: #111827;
    --muted: #6b7280;
    --border: #e5e7eb;
    --accent: #111827;
    --accent-text: #ffffff;
    font-family: system-ui, -apple-system, sans-serif;
    color: var(--text);
  }
  @media (prefers-color-scheme: dark) {
    :host {
      --background: #111827;
      --text: #f9fafb;
      --muted: #9ca3af;
      --border: #374151;
      --accent: #f9fafb;
      --accent-text: #111827;
    }
  }

  .screen {
    position: fixed;
    inset: 0;
    z-index: 2147483647;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 24px;
    background: var(--background);
    text-align: center;
  }
  .screen .icon svg { width: 56px; height: 56px; }
  .screen h1 { margin: 8px 0 0; font-size: 28px; font-weight: 650; }
  .screen p { margin: 0; font-size: 15px; color: var(--muted); }
  .screen .error { color: #dc2626; }
  .screen button {
    margin-top: 16px;
    padding: 14px 28px;
    border: 0;
    border-radius: 12px;
    background: var(--accent);
    color: var(--accent-text);
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
  }
  .screen button:disabled { opacity: 0.6; cursor: default; }
  [hidden] { display: none !important; }

  .badge {
    position: fixed;
    right: 12px;
    bottom: 12px;
    z-index: 2147483647;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border: 1px solid var(--border);
    border-radius: 999px;
    background: var(--background);
    color: var(--text);
    font: inherit;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
    opacity: 0.85;
    cursor: pointer;
  }
  .badge:hover { opacity: 1; }
  .badge svg { width: 13px; height: 13px; }
`
