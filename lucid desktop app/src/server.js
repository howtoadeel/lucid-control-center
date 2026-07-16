import express from "express";
import cors from "cors";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { store } from "./store.js";
import * as tuya from "./tuya.js";
import { parseXSense } from "./xsense.js";
import { createTask } from "./asana.js";

const here = dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json());

const TOKEN = process.env.LUCID_TOKEN || "change-me-to-a-long-random-string";
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "change-me-too";

/* ---- auth: bearer token for the app, role header for actions ---- */
function auth(req, res, next) {
  if ((req.headers.authorization || "") !== `Bearer ${TOKEN}`)
    return res.status(401).json({ error: "Unauthorized" });
  req.role = req.headers["x-role"] === "lead" ? "lead" : "ae";
  req.user = req.headers["x-user"] || (req.role === "lead" ? "Lead" : "AE");
  next();
}
function requireLead(req, res, next) {
  if (req.role !== "lead") return res.status(403).json({ error: "Unlocking requires Lead access" });
  next();
}
function log(req, what, house) { store.addEvent({ who: req.user, role: req.role, what, house }); }

/* ---- read state ---- */
app.get("/api/houses", auth, (req, res) => res.json(store.listHouses()));
app.get("/api/houses/:id/state", auth, (req, res) => {
  const h = store.house(req.params.id);
  if (!h) return res.status(404).json({ error: "No such house" });
  res.json({ id: h.id, name: h.name, where: h.where, doors: h.doors, thermo: h.thermo, safety: h.safety, mode: tuya.LIVE ? "live" : "demo" });
});
app.get("/api/houses/:id/events", auth, (req, res) => res.json(store.events(req.params.id)));

/* ---- doors ---- */
app.post("/api/doors/:id/unlock", auth, requireLead, async (req, res) => {
  await tuya.unlockDoor(req.params.id);
  const f = store.findDevice("door", req.params.id);
  log(req, `Unlocked ${f?.device.name}`, f?.house.id); store.broadcast({ type: "refresh" });
  res.json({ ok: true });
});
app.post("/api/doors/:id/lock", auth, requireLead, async (req, res) => {
  await tuya.lockDoor(req.params.id);
  const f = store.findDevice("door", req.params.id);
  log(req, `Locked ${f?.device.name}`, f?.house.id); store.broadcast({ type: "refresh" });
  res.json({ ok: true });
});
app.get("/api/doors/:id/codes", auth, async (req, res) => res.json(await tuya.listCodes(req.params.id)));
app.post("/api/doors/:id/codes", auth, async (req, res) => {
  const c = await tuya.addCode(req.params.id, req.body);
  const f = store.findDevice("door", req.params.id);
  log(req, `Created code · ${c.name} on ${f?.device.name}`, f?.house.id);
  res.json(c);
});
app.delete("/api/doors/:id/codes/:codeId", auth, async (req, res) => {
  await tuya.revokeCode(req.params.id, req.params.codeId);
  const f = store.findDevice("door", req.params.id);
  log(req, `Revoked a code on ${f?.device.name}`, f?.house.id);
  res.json({ ok: true });
});

/* ---- thermostat ---- */
app.post("/api/thermostats/:id/set", auth, async (req, res) => {
  await tuya.setThermo(req.params.id, req.body);
  const f = store.findDevice("thermo", req.params.id);
  log(req, req.body.mode ? `Set climate ${req.body.mode}` : `Set climate ${req.body.set}°`, f?.house.id);
  store.broadcast({ type: "refresh" });
  res.json({ ok: true });
});

/* ---- safety: acknowledge (both feeds) ---- */
app.post("/api/safety/:id/ack", auth, (req, res) => {
  const f = store.findDevice("safety", req.params.id);
  if (f) { f.device.ack = true; log(req, `Acknowledged alarm · ${f.device.name}`, f.house.id); store.broadcast({ type: "refresh" }); }
  res.json({ ok: true });
});

/* ---- live alert stream (SSE) ---- */
app.get("/api/stream", (req, res) => {
  if ((req.query.token || "") !== TOKEN) return res.status(401).end();
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
  res.flushHeaders();
  res.write(`data: ${JSON.stringify({ type: "hello" })}\n\n`);
  store.subscribe(res);
});

/* ---- webhooks (shared secret, no bearer) ---- */
function webhookOk(req) {
  return (req.query.key || req.headers["x-webhook-secret"]) === WEBHOOK_SECRET;
}
async function raiseSafety(houseId, safetyId, type, sourceLabel) {
  const house = store.house(houseId);
  const dev = house?.safety.find((s) => s.id === safetyId) || house?.safety[0];
  if (dev) {
    dev.ack = false;
    if (type === "smoke" || type === "co") dev.alarm = type;
    if (type === "clear") dev.alarm = "clear";
    if (type === "low_battery") dev.battery = Math.min(dev.battery, 0.15);
    if (type === "fault") dev.online = false;
  }
  const label = type === "smoke" ? "Smoke detected" : type === "co" ? "Carbon monoxide" : type === "low_battery" ? "Low battery" : type === "fault" ? "Device fault" : type === "clear" ? "Cleared" : "Alert";
  store.addEvent({ who: sourceLabel, role: "system", what: `${label} · ${dev?.name || "detector"}`, house: houseId });
  store.broadcast({ type: "alert", house: houseId, safetyId: dev?.id, alarm: type });
  if (type === "smoke" || type === "co") await createTask(`URGENT: ${label} at ${house?.name} · ${dev?.name}`, "Auto-raised by Lucid Control Center. Verify in X-Sense and dispatch.");
  if (type === "low_battery") await createTask(`Swap detector battery · ${house?.name} · ${dev?.name}`);
}

// X-Sense: forwarded phone push -> parse -> raise
app.post("/api/webhooks/xsense", async (req, res) => {
  if (!webhookOk(req)) return res.status(401).json({ error: "bad secret" });
  const { type, text } = parseXSense(req.body || {});
  const match = store.matchSafetyByText(text);
  if (!match) { store.addEvent({ who: "X-Sense", role: "system", what: `Unmatched alert: ${req.body.title || ""}` }); return res.json({ received: true, matched: false }); }
  await raiseSafety(match.houseId, match.safetyId, type, "X-Sense");
  res.json({ received: true, house: match.houseId, type });
});

// Tuya: device event -> raise (smoke/co/low battery/lock)
app.post("/api/webhooks/tuya", async (req, res) => {
  if (!webhookOk(req)) return res.status(401).json({ error: "bad secret" });
  const { devId, status } = req.body || {};
  const s = (status || [])[0] || {};
  const f = store.findDevice("safety", devId);
  if (f) {
    const type = s.code === "smoke_sensor_status" ? "smoke" : s.code === "co_status" ? "co" : (s.code === "battery_percentage" && s.value <= 20) ? "low_battery" : "info";
    if (type !== "info") await raiseSafety(f.house.id, devId, type, "Tuya");
  }
  res.json({ received: true });
});

/* ---- static dashboard ---- */
app.use(express.static(join(here, "..", "public")));
app.get("*", (req, res) => res.sendFile(join(here, "..", "public", "index.html")));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  tuya.startPolling(30);
  console.log(`Lucid Control Center on :${PORT}  [${tuya.LIVE ? "LIVE" : "DEMO"} mode]`);
});
