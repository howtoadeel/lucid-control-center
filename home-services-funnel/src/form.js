// Multi-step quote form. Captures UTM and click IDs so every lead can be tied
// back to the ad that produced it. Posts JSON to the configured endpoint.
(function () {
  var form = document.getElementById("quote");
  if (!form) return;
  var cfg = window.SITE || {};
  var steps = form.querySelectorAll(".step");
  var bar = form.querySelector(".progress i");
  var err = form.querySelector(".err");
  var cur = 0;

  // Attribution: keep first-touch values for 30 days.
  var keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid", "msclkid"];
  var qs = new URLSearchParams(location.search);
  var stored = {};
  try { stored = JSON.parse(localStorage.getItem("attr") || "{}"); } catch (e) {}
  if (!stored.t || Date.now() - stored.t > 2592e6) stored = { t: Date.now(), landing: location.pathname, referrer: document.referrer };
  keys.forEach(function (k) { if (qs.get(k) && !stored[k]) stored[k] = qs.get(k); });
  try { localStorage.setItem("attr", JSON.stringify(stored)); } catch (e) {}

  function show(i) {
    steps.forEach(function (s, n) { s.classList.toggle("on", n === i); });
    bar.style.width = Math.round(((i + 1) / steps.length) * 100) + "%";
    err.textContent = "";
    cur = i;
  }
  function valid(i) {
    var s = steps[i];
    if (s.querySelector(".opts") && !s.querySelector("input:checked")) return "Pick at least one option.";
    var bad = Array.prototype.find.call(s.querySelectorAll("input,select,textarea"), function (el) { return !el.checkValidity(); });
    if (bad) { bad.focus(); return bad.validationMessage || "Please check this field."; }
    return "";
  }
  form.addEventListener("click", function (e) {
    if (e.target.matches("[data-next]")) { e.preventDefault(); var m = valid(cur); if (m) err.textContent = m; else show(cur + 1); }
    if (e.target.matches("[data-back]")) { e.preventDefault(); show(cur - 1); }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var m = valid(cur); if (m) { err.textContent = m; return; }
    if (form.website && form.website.value) return; // honeypot
    var fd = new FormData(form);
    var lead = {
      service: form.dataset.service,
      needs: fd.getAll("needs"),
      property: fd.get("property"),
      timeline: fd.get("timeline"),
      zip: fd.get("zip"),
      name: fd.get("name"),
      phone: fd.get("phone"),
      email: fd.get("email"),
      details: fd.get("details"),
      consent: !!fd.get("consent"),
      page: location.pathname,
      submitted_at: new Date().toISOString(),
      attribution: stored
    };
    if (!cfg.formEndpoint) {
      err.innerHTML = "Online quotes are not switched on yet. Please call <a href=\"tel:" + cfg.phone + "\">" + cfg.phoneDisplay + "</a> and we will quote you on the phone.";
      return;
    }
    var btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Sending...";
    fetch(cfg.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); location.href = "thank-you.html?s=" + encodeURIComponent(form.dataset.service); })
      .catch(function () {
        btn.disabled = false; btn.textContent = "Try again";
        err.innerHTML = "That did not go through. Please try again or call <a href=\"tel:" + cfg.phone + "\">" + cfg.phoneDisplay + "</a>.";
      });
  });
  show(0);
})();
