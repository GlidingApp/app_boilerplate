# GlidingApp application boilerplate

Start here to build your own application for GlidingApp.

## How it works

Your app is a small website. GlidingApp shows it in a frame and talks to it through the code in `glidingConnector/`. Your app asks for data and GlidingApp answers with what the club approved.

This boilerplate is an **inspector**. It is a React and Ant Design app that shows the technical side:

| Tab | What you see |
|---|---|
| Init | What GlidingApp tells your app at the start: club, time zone, language, place, the manifest, which scopes you asked for and which the club **granted**, and which events arrive here |
| Iframe | The iframe permissions you asked for and which the club granted, with a button to try each one (fullscreen, copy text, pop-up, ...) |
| Methods | Every method of the API. For each one you see if you are allowed to call it, and you can run it and read the parsed JSON, or the error code |
| Events | The live events as they arrive |
| Traffic | Every raw message between your app and GlidingApp |

If you don't see this make sure you have the right **Manage applications** in GlidingApp.

## Try it on your computer

1. On GitHub, click the green **Code** button (top right), then **Download ZIP**. Unzip it.
2. Open the folder in an editor such as Visual Studio Code and open a terminal (**Terminal** > **New Terminal**).
3. Run `pnpm install`.
4. Run `pnpm start`. The app runs on `http://localhost:3000`.

If you open that address directly, the app tells you to open it in GlidingApp: the data only comes from GlidingApp.

**No pnpm yet?**

1. Install the LTS version of Node.js from https://nodejs.org.
2. Close the editor and open it again.
3. Run `npm install -g pnpm`. If you get a permission error, see https://pnpm.io/installation.

## Try it in your club

1. Keep `pnpm start` running.
2. In GlidingApp, go to **Admin** > **Apps** and click **New app**. Enter a slug, a name and a description.
3. In the **Developer** tab, enter port `3000`. Then copy what is in `manifest.json` into the form: the scopes with their reason, the permission `clipboard-write`, the place (**menu page**) and the question under **Extra configuration**.
4. In the **Installation** tab, the app is already installed in the sandbox. Check the scopes and choose the level (`pseudonym` or `full`). Answer the question, then save.
5. Open the app from the menu. If your browser asks for access to this computer, allow it.

Your app is now in the **sandbox**, which only accepts `localhost` addresses. Only its developers see it, each with their own club data. To check a phone layout, use the device mode of your browser.

### Put it anywhere, with any scopes

The boilerplate works at every place: a dashboard widget, a sign-up day widget, a drawer on a page of the administration or a menu page. Change the place in the **Developer** tab and open the app there. You can also create several apps that all point to port `3000`, each with its own place and its own combination of scopes, and compare what each one receives. That is the way to test what your own app will get before you write code for it.

Try this:

- In the **Init** tab, find a scope that is not granted. Remove it in the Installation tab, save, and reload the app.
- In the **Methods** tab, press **Run** on a method. A method with `scope_missing` needs a scope you did not get. A method with `method_unavailable` has no data at this place.
- Change the place to a drawer on the start day page (see below) and watch `available` change.
- Ask for `flights.own` only, then for `flights.view` with `pseudonym`, and then with `full`, and compare the flights you get.
- Open the **Traffic** tab and the browser console (filter on `[gliding]`) to see every message that goes in and out.

## Use an AI agent

Open the folder in an agent that can run commands. It reads `AGENTS.md`. Ask for example:

- To test: "Install what is missing, including pnpm, start the app and tell me what to click in GlidingApp."
- To change: "Show the number of flights per aircraft this season. Do not change `glidingConnector/`. Run `pnpm build` to check."
- To publish: "Upload this folder to my repository <address> and tell me how to switch on GitHub Pages."

Sign in to GitHub yourself, and do the steps and declarations in GlidingApp yourself. Never paste member data or passwords into an AI tool.

## Publish it

1. Create a free account on https://github.com and a new, empty, public repository.
2. Upload this folder to it. An AI agent can do this, or follow the commands GitHub shows on the empty repository.
3. In the repository, go to **Settings** > **Pages** and set **Source** to **GitHub Actions**. Under **Actions**, check that the deploy run succeeded, or start it again. From now on every push to `main` publishes the app.
4. Your app is at `https://<your-name>.github.io/<repository>/`.
5. Copy the token from the app settings in GlidingApp into `public/glidingapp-app.txt` and upload the change.
6. In the **Developer** tab, enter the new address and move the app from sandbox to **private**.

| Status | Visible to | Needed |
|---|---|---|
| Sandbox | Developers added to the app | A localhost address |
| Private | Your club | Your declaration, https, domain check, two developers with **Manage applications**, approval by an application admin |
| In review | Your club | Your request and declaration |
| Public | Clubs that install it | Approval by GlidingApp |

By declaring, you state that your app stores no club data or personal data on a server.

### Make it public

Install and approve the app in your own club, then request a review in the **Developer** tab. GlidingApp checks the scopes, privacy statement, contact and whether the app works. The code is not reviewed. A GlidingApp administrator can open the app in your club during the review.

A change during the review sets the app back to private. A public app shows the name and avatar of your club, in GlidingApp and on the website. To keep developing, add a second app in the sandbox.

### Domain check

The token file proves that the address is yours. It is checked when you save the app and once a day, and you can start a check yourself. After three failed days the app is switched off, and it returns once the file is found again.

### Other hosting

Any static https host works. If your host sends frame headers, allow `https://*.gliding.app` and `https://*.zweef.app`. GitHub Pages is not meant for commercial sites. A source link labels your app **Open source**.

## Reference

### Connector

```js
import { gliding } from '../glidingConnector/index.js';

const app = await gliding.connect();
app.init; // what GlidingApp told the app, see below
const today = await app.request('flights.current'); // start day page only
const day = await app.request('signups.view', { date: '2026-12-27' });
const season = await app.requestAll('flights.view', { 
  filter: { date_from: '2026-01-01', date_to: '2026-12-31' },
});
const stop = app.subscribe('flights.subscribe', onFlightUpdate); // stop() ends it
```

`gliding.connect()` gives the same app every time you call it. Outside GlidingApp it rejects with `not_framed`.

A failed request throws a `GlidingError` with `code` and `message`. 

### The init message

Your app receives this once, at the start:

| Key | Meaning |
|---|---|
| `apiVersion` | Version of the connector API |
| `club` | `{ name }` of the club |
| `locale`, `timezone` | Language of the user and time zone of the club |
| `slot` | The place of the app |
| `context` | At a sign-up day widget: `{ date, day_id }`, otherwise empty |
| `manifest` | The manifest as GlidingApp knows it: what you asked for |
| `scopes` | What the club **granted**: `{ "flights.view": "pseudonym", "club.read": true }`. A scope that is not here was not granted |
| `available` | The methods and events that work at this place, taking the granted scopes into account |
| `permissions` | The iframe permissions the club granted, a subset of the names in the manifest |
| `config` | The answers of the application admin to your questions |
| `data` | `{ me: { id } }` with the uuid of the user, only if you have a scope with member data |
| `theme` | `light` or `dark`, what the user sees. A change arrives as the event `theme.changed` |

### Live events

There is one data event: `flights.subscribe`. GlidingApp sends the whole flight each time a flight changes, whether the change came from a pilot, the websocket or OGN. A deleted flight arrives as `{ id, deleted: true }`. 

## Rules for your code

> [!WARNING]
> Configuration answers and your code reach the browser of every user. Never put passwords or API keys in them.

- Do not change `glidingConnector/`.
- Browser storage may hold preferences, never personal data.
- Do not store club data or personal data on a server.
- For error reports, use your own bughunting tool (e.g. Sentry project) and send no club or member data (disable any PII going to those servers).

### Changes after publishing

If you add a scope or an iframe permission, or change the address, after the app is published, the app is switched off in every club until its application admin approves again. Each scope change must be described. Every change to the manifest or address of a public app is e-mailed to the application admins of the clubs that installed it.
