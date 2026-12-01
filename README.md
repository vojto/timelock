# Timelock

A Chrome extension that limits how often you visit social networks.
Example: two sessions a day, 15 minutes each.

![x.com locked until 08:00, with the Timelock side panel open](docs/screenshot.webp)

## How it works

- You pick the sites to lock and the reset times, like 08:00 and 12:00.
- Each reset time gives you one session. It starts when you press **Start**.
- Outside a session you are logged out of the locked sites. Your login is saved with
  [time-lock encryption](https://docs.drand.love/docs/timelock-encryption/), so nothing
  can open it before the next reset time. Not even editing the settings.
- When a session ends, the login is saved again and locked until the next reset time.

Same idea as the [Browser](https://github.com/vojto/browser) app, but inside Chrome.

## Install

```bash
npm install
```

```bash
npm run build
```

Then open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked**
and pick the `dist` folder. Click the Timelock icon to open the side panel.

## Develop

- `npm run watch` rebuilds on every change.
- `npm test` runs the quick checks. Needs internet.
- `npm run test:browser` runs the whole flow in a real Chromium against a fake site.
  First time: `npx playwright install chromium`.

## Where things are

- `src/background` – the lock rules (`locker.ts`), encryption, cookies.
- `src/content` – the on-site locked screen and the countdown badge.
- `src/sidepanel` – the side panel (React).
- `src/shared` – types, storage and schedule helpers used by all three.

## Things to know

- It assumes you can't just log in again: use 2FA and keep the authenticator out of reach.
- Cookies and local storage are locked. IndexedDB is wiped but not saved.
- During a session the login is open, so only the extension counts the minutes.
- Starting a session needs internet, to fetch the key.
- The time-lock library ([tlock-js](https://github.com/drand/tlock-js)) does the encryption.

## License

MIT
