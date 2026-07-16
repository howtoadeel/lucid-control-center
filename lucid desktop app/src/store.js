// Canonical runtime state the UI reads. Seeded from houses.json, then kept
// fresh by device polling (live mode) and webhooks (both modes).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const houses = JSON.parse(readFileSync(join(here, "..", "houses.json"), "utf8"));

const rand = (a, b) => Math.round((a + Math.random() * (b - a)) * 100) / 100;

// Build mutable runtime state with sensible defaults (used directly in demo mode).
const state = {};
for (const [id, h] of Object.entries(houses)) {
  state[id] = {
    id, name: h.name, where: h.where,
    doors: h.doors.map((d) => ({ ...d, online: true, locked: true, battery: rand(0.25, 0.95) })),
    thermo: { ...h.thermostat, online: true, temp: 76, set: 74, mode: "cool" },
    safety: h.safety.map((s) => ({ ...s, online: true, alarm: "clear", ack: false, battery: rand(0.4, 0.95) })),
  };
}
// a couple of demo exceptions so the board isn't empty
if (state.palmetto) {
  state.palmetto.doors[1].battery = 0.14;
  state.palmetto.doors[2].locked = false;
}

const events = [];
const subs = new Set();

export const store = {
  houses,
  listHouses: () => Object.values(state).map(({ id, name, where }) => ({ id, name, where })),
  house: (id) => state[id],
  findDevice(kind, deviceId) {
    for (const h of Object.values(state)) {
      const arr = kind === "door" ? h.doors : kind === "safety" ? h.safety : [h.thermo];
      const d = arr.find((x) => x.id === deviceId);
      if (d) return { house: h, device: d };
    }
    return null;
  },
  // resolve which house/safety a free-text X-Sense notification belongs to
  matchSafetyByText(text) {
    const t = text.toLowerCase();
    for (const [id, h] of Object.entries(houses)) {
      for (const s of h.safety) {
        const keys = s.match || [h.name.toLowerCase().split(" ")[0], s.name.toLowerCase()];
        if (keys.every((k) => t.includes(k)) || keys.some((k) => t.includes(k) && t.includes(h.name.toLowerCase().split(" ")[0]))) {
          return { houseId: id, safetyId: s.id };
        }
      }
    }
    return null;
  },
  addEvent(e) {
    const ev = { id: Math.random().toString(36).slice(2), at: Date.now(), ...e };
    events.unshift(ev);
    if (events.length > 500) events.pop();
    this.broadcast({ type: "event", event: ev });
    return ev;
  },
  events: (houseId) => events.filter((e) => !houseId || e.house === houseId).slice(0, 25),
  // SSE
  subscribe(res) { subs.add(res); res.on("close", () => subs.delete(res)); },
  broadcast(payload) {
    const data = `data: ${JSON.stringify(payload)}\n\n`;
    for (const res of subs) { try { res.write(data); } catch {} }
  },
};
