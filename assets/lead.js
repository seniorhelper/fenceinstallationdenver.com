/* Lead form -> Eye To Ad lead server. Details travel in the POST body only, never in the URL. */
(function () {
  "use strict";
  var LEAD = "https://clients.eyetoad.com/lead/send.php";
  var form = document.getElementById("lead");
  if (!form) { return; }
  var shown = Date.now();
  var SITE = location.hostname.replace(/^www\./, "");
  var msg = document.getElementById("lead-msg");
  var btn = form.querySelector("button[type=submit]");

  function say(text, bad) {
    msg.textContent = text;
    msg.className = bad ? "form-msg bad" : "form-msg";
  }
  function done() {
    form.hidden = true;
    var d = document.getElementById("lead-done");
    d.hidden = false;
    d.focus();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      say("Please fill in the fields marked required, and tick the consent box.", true);
      form.reportValidity();
      return;
    }
    var fd = new FormData(form);
    if (String(fd.get("_honey") || "").trim()) { done(); return; }
    var consent = document.getElementById("consent-text");
    fd.set("consent_text", consent.textContent.replace(/\s+/g, " ").trim());
    fd.set("consent_at", new Date().toISOString());
    fd.set("site", SITE);
    fd.set("page", location.pathname.slice(0, 300));
    fd.set("_t", String(shown));
    fd.set("_subject", "New fence request - " + SITE);
    fd.set("lead_device", window.innerWidth < 760 ? "phone" : "desktop");
    btn.disabled = true;
    say("Sending...", false);
    fetch(LEAD, { method: "POST", body: fd, headers: { "Accept": "application/json" }, credentials: "omit", referrerPolicy: "strict-origin-when-cross-origin" })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok || !j || j.ok !== true) { throw new Error("not sent"); }
        });
      })
      .then(function () { say("", false); done(); })
      .catch(function () {
        btn.disabled = false;
        say("Sorry, your request did not send. Please try again, or email info@eyetoad.com.", true);
      });
  });
})();
