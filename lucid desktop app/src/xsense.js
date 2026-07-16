// Turns a forwarded X-Sense push (title + body text) into a structured alert.
export function parseXSense({ title = "", body = "" }) {
  const text = `${title} ${body}`.toLowerCase();
  const type =
    /smoke/.test(text) ? "smoke" :
    /(carbon monoxide|\bco\b)/.test(text) ? "co" :
    /low battery/.test(text) ? "low_battery" :
    /(offline|fault|malfunction)/.test(text) ? "fault" :
    /(cleared|back to normal|danger.*passed)/.test(text) ? "clear" : "info";
  return { text, type };
}
