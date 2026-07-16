// Tuya adapter. In DEMO mode (no keys) every call mutates the in-memory store,
// so the app runs with nothing configured. In LIVE mode it calls Tuya Cloud
// and mirrors the result back into the store the UI reads.
import { store } from "./store.js";

export const LIVE = Boolean(process.env.TUYA_KEY && process.env.TUYA_SECRET);

let ctx = null;
async function tuya() {
  if (ctx) return ctx;
  const { TuyaContext } = await import("@tuya/tuya-connector-nodejs"); // only needed live
  ctx = new TuyaContext({
    baseUrl: process.env.TUYA_BASE || "https://openapi.tuyaus.com",
    accessKey: process.env.TUYA_KEY,
    secretKey: process.env.TUYA_SECRET,
  });
  return ctx;
}
async function dps(id) {
  const t = await tuya();
  const r = await t.request({ method: "GET", path: `/v1.0/devices/${id}/status` });
  return Object.fromEntries((r.result || []).map((x) => [x.code, x.value]));
}

/* ---- doors (DGLock) ---- */
export async function unlockDoor(deviceId) {
  const found = store.findDevice("door", deviceId);
  if (!LIVE) { if (found) found.device.locked = false; return { ok: true }; }
  const t = await tuya();
  const ticket = await t.request({ method: "POST", path: `/v1.0/smart-lock/devices/${deviceId}/password-ticket` });
  await t.request({
    method: "POST", path: `/v1.0/smart-lock/devices/${deviceId}/door-lock/remote-unlocks`,
    body: { ticket_id: ticket.result.ticket_id, remote_unlock_type: "remoteUnlockWithoutPwd" },
  });
  if (found) found.device.locked = false;
  return { ok: true };
}
export async function lockDoor(deviceId) {
  const found = store.findDevice("door", deviceId);
  if (found) found.device.locked = true;
  if (LIVE) { const t = await tuya(); await t.request({ method: "POST", path: `/v1.0/devices/${deviceId}/commands`, body: { commands: [{ code: "lock_motor_state", value: true }] } }); }
  return { ok: true };
}
export async function listCodes(deviceId) {
  if (!LIVE) return demoCodes[deviceId] || [];
  const t = await tuya();
  const r = await t.request({ method: "GET", path: `/v1.0/smart-lock/devices/${deviceId}/temp-passwords` });
  return (r.result?.records || []).map((c) => ({ id: c.id, name: c.name, code: c.password, ends: c.invalid_time ? c.invalid_time * 1000 : null, type: c.invalid_time ? "timed" : "ongoing" }));
}
export async function addCode(deviceId, { name, code, timed, hours }) {
  const entry = { id: Math.random().toString(36).slice(2), name: name || "New code", code, ends: timed ? Date.now() + Number(hours) * 3600e3 : null, type: timed ? "timed" : "ongoing" };
  if (!LIVE) { (demoCodes[deviceId] ||= []).unshift(entry); return entry; }
  const t = await tuya();
  const ticket = await t.request({ method: "POST", path: `/v1.0/smart-lock/devices/${deviceId}/password-ticket` });
  const body = { password: code, password_type: "ticket", ticket_id: ticket.result.ticket_id, name };
  if (timed) { const s = Math.floor(Date.now() / 1000); body.effective_time = s; body.invalid_time = s + Number(hours) * 3600; }
  const r = await t.request({ method: "POST", path: `/v1.0/smart-lock/devices/${deviceId}/temp-password`, body });
  return { ...entry, id: r.result?.id || entry.id };
}
export async function revokeCode(deviceId, codeId) {
  if (!LIVE) { demoCodes[deviceId] = (demoCodes[deviceId] || []).filter((c) => c.id !== codeId); return { ok: true }; }
  const t = await tuya();
  await t.request({ method: "DELETE", path: `/v1.0/smart-lock/devices/${deviceId}/temp-passwords/${codeId}` });
  return { ok: true };
}
const demoCodes = {
  dg_front_xxx: [{ id: "k1", name: "Member · Room 1", code: "480219", ends: null, type: "ongoing" }],
  dg_bfront_xxx: [{ id: "k2", name: "Member · Room 1", code: "639140", ends: null, type: "ongoing" }],
};

/* ---- thermostat ---- */
export async function setThermo(deviceId, { set, mode }) {
  const found = store.findDevice("thermo", deviceId);
  if (found) { if (set != null) found.device.set = set; if (mode) found.device.mode = mode; }
  if (LIVE) {
    const t = await tuya(); const commands = [];
    if (set != null) commands.push({ code: "temp_set_f", value: set });
    if (mode) commands.push({ code: "mode", value: mode });
    await t.request({ method: "POST", path: `/v1.0/devices/${deviceId}/commands`, body: { commands } });
  }
  return { ok: true };
}

/* ---- live polling: refresh store from Tuya every N seconds ---- */
export function startPolling(seconds = 30) {
  if (!LIVE) return;
  const tick = async () => {
    for (const h of store.listHouses()) {
      const house = store.house(h.id);
      for (const d of house.doors) {
        try { const s = await dps(d.id); d.online = s.online ?? d.online; d.locked = s.lock_motor_state === false ? false : true; if (s.residual_electricity != null) d.battery = s.residual_electricity / 100; } catch {}
      }
      for (const sf of house.safety.filter((x) => x.source === "tuya")) {
        try { const s = await dps(sf.id); sf.online = s.online ?? sf.online; sf.alarm = s.smoke_sensor_status === "alarm" ? "smoke" : s.co_status === "alarm" ? "co" : "clear"; if (s.battery_percentage != null) sf.battery = s.battery_percentage / 100; } catch {}
      }
    }
    store.broadcast({ type: "refresh" });
  };
  setInterval(tick, seconds * 1000);
}
