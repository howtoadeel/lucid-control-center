# Lucid Control Center

One dashboard for a co-living portfolio: DGLock doors, a Tuya thermostat, and
smoke/CO safety, all on a single Tuya cloud, plus an X-Sense notification bridge.
Runs out of the box in demo mode and flips to live when you add your keys.

## Run it locally

```bash
npm install
cp .env.example .env        # set LUCID_TOKEN and WEBHOOK_SECRET at minimum
npm start
```

Open http://localhost:3001 and paste your `LUCID_TOKEN`. With no Tuya keys it
runs in DEMO mode (seeded data, simulated actions) so you can click everything.

## Go live

1. Pair your DGLock, Tuya thermostat, and any Tuya smoke/CO sensor to one
   Smart Life / Tuya Smart account.
2. Create a Tuya IoT cloud project (US data center), link that app account, and
   subscribe to the Smart Lock API product (this one may need a Tuya support
   ticket to enable).
3. Put `TUYA_KEY`, `TUYA_SECRET`, and `TUYA_BASE` in `.env`.
4. Open `houses.json` and replace every `_xxx` device id with the real device
   ids from your Tuya project. Set each safety device's `source` and, for
   X-Sense ones, the `match` keywords (see below).
5. Restart. The header will read LIVE and the poller keeps state fresh.

## Deploy

- **Render:** push to GitHub, "New Web Service", it reads `render.yaml`. Set
  `TUYA_KEY` / `TUYA_SECRET` in the dashboard.
- **Railway / Fly / any VPS:** `npm install` then `node src/server.js` behind
  the `Procfile`. On a VPS use `pm2 start src/server.js`.
- Put it behind HTTPS. The webhooks and SSE both need a public URL.

## Webhooks

Both require the shared secret, either `?key=SECRET` or header `x-webhook-secret`.

- `POST /api/webhooks/tuya` — register in the Tuya message/pulsar service. Fires
  on smoke, CO, and low-battery device events.
- `POST /api/webhooks/xsense` — receives a forwarded phone notification as
  `{ "title": "...", "body": "..." }`, parses the type, matches it to a house
  by the `match` keywords in houses.json, raises the alert, and pages via Asana.

## X-Sense bridge (the phone forwarder)

X-Sense has no API. The only outbound signal is a push to the X-Sense Home
Security app. Run that app on an always-on Android device signed into the
account that owns the base stations, and forward its notifications to
`/api/webhooks/xsense`. One account covers up to 5 Homes, so budget one device
per ~5 houses. Name each detector's **location** in the X-Sense app so the text
contains something your `match` keywords can catch (e.g. "Palmetto Hallway").

### MacroDroid recipe (easiest)

1. Install MacroDroid, grant Notification access.
2. New Macro.
3. **Trigger:** Notification Received -> Application: X-Sense Home Security.
4. **Action:** HTTP Request (POST)
   - URL: `https://YOUR_HOST/api/webhooks/xsense?key=YOUR_WEBHOOK_SECRET`
   - Content type: `application/json`
   - Body:
     ```json
     {"title":"[notification_title]","body":"[notification_text]"}
     ```
     (insert those with the MacroDroid magic-text variable picker)
5. Save. Trigger a test alarm in the X-Sense app; the dashboard should light up.

### Tasker + AutoNotification (alternative)

1. Install Tasker and the AutoNotification plugin; grant notification access.
2. Profile -> Event -> Plugin -> AutoNotification Intercept. Filter to the
   X-Sense app package.
3. Task -> HTTP Request: Method POST, URL
   `https://YOUR_HOST/api/webhooks/xsense?key=YOUR_WEBHOOK_SECRET`,
   Headers `Content-Type:application/json`, Body
   `{"title":"%antitle","body":"%antext"}`.

Any open-source "notification listener to webhook" app works the same way: match
the X-Sense package, POST title + text to the endpoint.

## Roles

The dashboard sends `x-role: lead|ae`. Unlocking a door requires `lead`; AEs
manage codes, climate, and can acknowledge alarms. Swap the token gate for real
per-user auth (Clerk, Auth0) before wider rollout.

## Asana (optional)

Set `ASANA_TOKEN` and `ASANA_PROJECT` to auto-open a task on smoke, CO, and low
battery events. Leave blank to skip.
