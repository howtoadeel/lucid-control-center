// Builds static landing pages into dist/ from site.config.json and services.json.
// Usage: node build.js
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const site = JSON.parse(fs.readFileSync(path.join(root, "site.config.json"), "utf8"));
const services = JSON.parse(fs.readFileSync(path.join(root, "services.json"), "utf8"));
const out = path.join(root, "dist");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of ["style.css", "form.js"]) fs.copyFileSync(path.join(root, "src", f), path.join(out, f));

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fill = (s) => s.replace(/\{area\}/g, site.serviceArea);
const todos = JSON.stringify(site).includes("TODO");
const publicCfg = { phone: site.phone, phoneDisplay: site.phoneDisplay, formEndpoint: site.formEndpoint };

function shell({ title, desc, body, schema }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="stylesheet" href="style.css">${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ""}
<script>window.SITE=${JSON.stringify(publicCfg)}</script></head><body>
${todos && site.showTodoBanner ? `<div class="todo">Preview build: phone, email, form endpoint or trust wording still marked TODO in site.config.json.</div>` : ""}
<header class="top"><div class="wrap"><a class="logo" href="index.html">${esc(site.brandShort)}<span>.</span> ${esc(site.brand.replace(site.brandShort, "").trim())}</a>
<a class="call" href="tel:${esc(site.phone)}">Call ${esc(site.phoneDisplay)}</a></div></header>
${body}
<footer><div class="wrap">${esc(site.brand)} serves ${esc(site.serviceArea)}: ${site.cities.map(esc).join(", ")}.<br>&copy; ${new Date().getFullYear()} ${esc(site.brand)}</div></footer>
<div class="sticky"><a class="s1" href="tel:${esc(site.phone)}">Call now</a><a class="s2" href="#quote-card">Free quote</a></div>
</body></html>`;
}

function quoteForm(svc) {
  const opts = svc.options.map((o) => `<label><input type="checkbox" name="needs" value="${esc(o)}">${esc(o)}</label>`).join("");
  return `<div class="card" id="quote-card"><h2>${esc(svc.cta)}</h2><p class="note">Takes about 30 seconds. ${esc(site.responsePromise)}</p>
<form id="quote" data-service="${esc(svc.slug)}" novalidate><div class="progress"><i></i></div>
<div class="step"><div class="field"><label>What do you need?</label></div><div class="opts">${opts}</div>
<button class="btn" data-next>Next</button></div>
<div class="step"><div class="row"><div class="field"><label for="property">Property type</label><select id="property" name="property" required>
<option value="">Choose</option><option>Single-family home</option><option>Townhome or condo</option><option>Rental property</option><option>Commercial</option></select></div>
<div class="field"><label for="zip">ZIP code</label><input id="zip" name="zip" inputmode="numeric" pattern="[0-9]{5}" maxlength="5" required></div></div>
<div class="field"><label for="timeline">When do you need it?</label><select id="timeline" name="timeline" required><option value="">Choose</option>
<option>As soon as possible</option><option>Within 2 weeks</option><option>Within a month</option><option>Just pricing for now</option></select></div>
<div class="field"><label for="details">Anything we should know? (optional)</label><textarea id="details" name="details" rows="2"></textarea></div>
<button class="btn" data-next>Next</button><button class="back" data-back>Back</button></div>
<div class="step"><div class="field"><label for="name">Name</label><input id="name" name="name" autocomplete="name" required></div>
<div class="row"><div class="field"><label for="phone">Phone</label><input id="phone" name="phone" type="tel" autocomplete="tel" pattern="[0-9()+.\\- ]{10,}" required></div>
<div class="field"><label for="email">Email (optional)</label><input id="email" name="email" type="email" autocomplete="email"></div></div>
<input name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
<label class="fine"><input type="checkbox" name="consent" required> I agree to be contacted by ${esc(site.brand)} by phone, text or email about my quote. Message and data rates may apply. Reply STOP to opt out.</label>
<button class="btn" type="submit">${esc(svc.cta)}</button><button class="back" data-back>Back</button></div>
<div class="err" role="alert"></div></form></div><script src="form.js"></script>`;
}

for (const svc of services) {
  const title = `${fill(svc.title)} | ${site.brand}`;
  const body = `<section class="hero"><div class="wrap"><div><span class="eyebrow">${esc(svc.name)} in ${esc(site.serviceArea)}</span>
<h1>${esc(svc.headline)}</h1><p class="sub">${esc(svc.sub)}</p><ul class="trust">${site.trustPoints.filter((t) => !t.startsWith("TODO")).map((t) => `<li>${esc(t)}</li>`).join("")}<li>${esc(site.responsePromise)}</li></ul></div>
${quoteForm(svc)}</div></section>
<section><div class="wrap"><h2 class="t">Why homeowners choose ${esc(site.brandShort)}</h2><div class="grid4">${svc.benefits.map(([h, p]) => `<div class="tile"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("")}</div></div></section>
<section style="background:#fff"><div class="wrap"><h2 class="t">How it works</h2><div class="grid3">${svc.steps.map(([h, p], i) => `<div class="tile"><span class="num">${i + 1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("")}</div></div></section>
<section><div class="wrap"><h2 class="t">Questions</h2>${svc.faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></section>
<section class="band"><div class="wrap"><h2 class="t">Ready for a quote?</h2><p>${esc(site.responsePromise)}</p><a class="call" href="#quote-card">${esc(svc.cta)}</a></div></section>`;
  const schema = { "@context": "https://schema.org", "@type": "HomeAndConstructionBusiness", name: site.brand, telephone: site.phone, areaServed: site.cities, makesOffer: { "@type": "Offer", itemOffered: { "@type": "Service", name: svc.name } } };
  fs.writeFileSync(path.join(out, `${svc.slug}.html`), shell({ title, desc: svc.sub, body, schema }));
}

const hub = `<section class="hero"><div class="wrap" style="grid-template-columns:1fr"><div><span class="eyebrow">${esc(site.serviceArea)}</span>
<h1>${esc(site.tagline)}</h1><p class="sub">Pick a service to get a free quote.</p></div></div></section>
<section><div class="wrap"><div class="grid3">${services.map((s) => `<a class="tile svc" href="${s.slug}.html"><h3>${esc(s.name)}${s.pilot ? '<span class="tag">Most requested</span>' : ""}</h3><p>${esc(s.sub)}</p></a>`).join("")}</div></div></section>`;
fs.writeFileSync(path.join(out, "index.html"), shell({ title: `${site.brand} | ${site.serviceArea}`, desc: site.tagline, body: hub }));

const thanks = `<section class="thanks"><div class="wrap"><h1>Thanks, we got it.</h1><p>${esc(site.responsePromise)}</p>
<p>Need it sooner? Call <a href="tel:${esc(site.phone)}">${esc(site.phoneDisplay)}</a>.</p><p><a href="index.html">Back to services</a></p></div></section>
<script>/* Conversion event hook for ad pixels goes here once accounts are connected. */</script>`;
fs.writeFileSync(path.join(out, "thank-you.html"), shell({ title: `Thank you | ${site.brand}`, desc: "Quote request received", body: thanks }).replace("<head>", '<head><meta name="robots" content="noindex">'));

console.log(`Built ${services.length + 2} pages into dist/${todos ? " (TODO values remain in site.config.json)" : ""}`);
