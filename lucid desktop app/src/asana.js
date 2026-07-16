// Optional: open an Asana task when something needs a human. No-op if unconfigured.
const TOKEN = process.env.ASANA_TOKEN;
const PROJECT = process.env.ASANA_PROJECT;
const SECTION = process.env.ASANA_SECTION;

export async function createTask(name, notes = "") {
  if (!TOKEN || !PROJECT) return { skipped: true };
  try {
    const r = await fetch("https://app.asana.com/api/1.0/tasks", {
      method: "POST",
      headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ data: { name, notes, projects: [PROJECT], ...(SECTION ? { memberships: [{ project: PROJECT, section: SECTION }] } : {}) } }),
    });
    const j = await r.json();
    return { ok: r.ok, gid: j.data?.gid };
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}
