# Instructions for AI agents

This is a GlidingApp application: a small React and Ant Design website that GlidingApp shows in a frame. Read `README.md` first.

## Commands

- `pnpm install` once, then `pnpm start` (port 2100, strict) and `pnpm build` to check the app. There are no tests.
- If pnpm is missing: install the LTS version of Node.js, then `npm install -g pnpm`.
- Run `pnpm build` after every change and fix errors before you say you are done.

## Structure

- `glidingConnector/index.js`: the connection with GlidingApp. **Never change it.** It is replaced when the API changes.
- `src/`: the app. `App.jsx` is the shell, `tabs/` holds the inspector tabs (`InitTab.jsx`, `IframeTab.jsx`, `MethodsTab.jsx`, `EventsTab.jsx` and `TrafficTab.jsx`).
- `manifest.json`: what the app needs (scopes with a reason, permissions, place, questions). A change here must also be made in the app settings in GlidingApp; tell the user to do that.
- `public/glidingapp-app.txt`: the token that proves the address. Leave it unless the user gives you the token.
- Code is JavaScript and JSX, no TypeScript. Style: StandardJS, no semicolons is fine, keep the existing style.

## How to talk to GlidingApp

```js
import { gliding } from '../glidingConnector/index.js'
const app = await gliding.connect()            // app.init: manifest, scopes (granted), available, config, locale, ...
const result = await app.request('club.read')  // throws GlidingError { code, message }
const all = await app.requestAll('flights.view', { filter: { date_from, date_to } })
const stop = app.subscribe('flights.subscribe', handler)
```

- Check `app.init.scopes` (granted) and `app.init.available` before you call a method. A method that is not available returns `scope_missing` or `method_unavailable`.
- A new method needs a scope in `manifest.json` and a row in `METHODS` in `src/tabs/MethodsTab.jsx`. Tell the user to add the scope in GlidingApp and to approve it.
- Methods: `club.read`, `day.read`, `fleet.read`, `me.name`, `me.profile`, `me.recency`, `members.names`, `members.contact`, `flights.current`, `flights.view`, `signups.current`, `signups.view`. Events: `flights.subscribe`, `theme.changed`.
- The error codes are `unknown_method`, `scope_missing`, `invalid_params`, `not_allowed`, `method_unavailable`, `data_unavailable`, `internal`, and from the connector `timeout`, `closed`, `host_not_responding`, `not_framed`.

## Rules that never bend

- Do not store club data or personal data on a server, and send none to any other service.
- Browser storage may hold preferences, never personal data.
- Never put passwords, API keys or tokens in the code or in the configuration answers: both reach the browser of every user.
- Never ask the user to paste member data or passwords. Use made-up data when you need an example.
- Do not add tracking or error reporting that sends club or member data.
- Signing in to GitHub, creating the app in GlidingApp, approving scopes and the privacy declaration are for the user to do. Tell them which steps.
