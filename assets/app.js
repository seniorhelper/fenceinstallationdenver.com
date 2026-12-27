/* Page wiring for the checker. All text is added with textContent. */
(function () {
  "use strict";
  var R = window.FenceRules, C = window.FenceCalc;
  var form = document.getElementById("checker");
  if (!form || !R || !C) { return; }
  var $ = function (id) { return document.getElementById(id); };
  var current = null;

  function el(tag, text, cls) {
    var n = document.createElement(tag);
    if (text !== undefined && text !== null) { n.textContent = text; }
    if (cls) { n.className = cls; }
    return n;
  }
  function link(s) {
    var p = el("p", null, "src");
    var a = el("a", s.label);
    a.href = s.url;
    a.rel = "noopener nofollow";
    p.appendChild(a);
    p.appendChild(document.createTextNode(" · checked " + R.CHECKED));
    return p;
  }
  function card(title, badge, state, texts, sources) {
    var c = el("section", null, "card " + state);
    var h = el("h3", title);
    if (badge) { h.appendChild(el("span", badge, "badge")); }
    c.appendChild(h);
    texts.forEach(function (t) { c.appendChild(el("p", t)); });
    (sources || []).forEach(function (s) { c.appendChild(link(s)); });
    return c;
  }

  function read() {
    var f = form.elements;
    return {
      city: f.city.value, yard: f.yard.value, material: f.material.value, style: f.design.value,
      height: f.height.value, length: f.feet.value, gates: f.gates.value,
      corner: f.corner.value === "yes", hoa: f.hoa.value === "yes", pool: f.pool.value === "yes"
    };
  }

  function assumptionValues() {
    var o = {};
    Array.prototype.forEach.call(document.querySelectorAll("[data-assume]"), function (i) { o[i.getAttribute("data-assume")] = i.value; });
    return o;
  }
  function fillAssumptions(s) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-assume]"), function (i) { i.value = s[i.getAttribute("data-assume")]; });
  }

  function drawEstimate(est) {
    var box = $("estimate");
    box.textContent = "";
    if (est.error) { box.appendChild(el("p", est.error, "error")); return; }
    var t = el("table");
    var body = el("tbody");
    est.items.forEach(function (row) {
      var tr = el("tr");
      var th = el("th", row[0]);
      th.setAttribute("scope", "row");
      tr.appendChild(th);
      tr.appendChild(el("td", String(row[1])));
      body.appendChild(tr);
    });
    t.appendChild(body);
    box.appendChild(t);
    box.appendChild(el("p", "Based on " + est.run + " feet of fence (gates taken out), one straight run. Corners, ends and slopes can add posts. These are quantities to plan with, not an order list.", "small"));
  }

  function setHidden(a, res, est) {
    var map = {
      tool_city: res.city.name, tool_yard: C.YARDS[a.yard], tool_corner_lot: a.corner ? "yes" : "no",
      tool_height: C.feet(a.height), tool_material: C.MATERIALS[a.material] + " (" + a.style + ")",
      tool_length_ft: String(a.length), tool_gates: String(a.gates), tool_hoa: a.hoa ? "yes" : "no",
      tool_pool: a.pool ? "yes" : "no", tool_summary: C.summary(a, res, est)
    };
    var holder = $("tool-fields");
    holder.textContent = "";
    Object.keys(map).forEach(function (k) {
      var i = el("input");
      i.type = "hidden"; i.name = k; i.value = map[k];
      holder.appendChild(i);
    });
  }

  function render(a) {
    var res = C.evaluate(a), c = res.city;
    var hs = res.height.status, ps = res.permit.status;
    var heightBadge = hs === "ok" ? "Within limit" : hs === "over" ? "Over the limit" : "Check this";
    var permitBadge = ps === "yes" ? "Permit needed" : ps === "no" ? "Usually no permit" : "Ask the city";

    $("headline").textContent = c.name.replace(/ \(.*\)/, "") + ": " + permitBadge.toLowerCase() + ". Height: " + heightBadge.toLowerCase() + ".";

    var cards = $("cards");
    cards.textContent = "";
    cards.appendChild(card("Permit", permitBadge, ps, [res.permit.text], c.permitSrc));
    cards.appendChild(card("Height in your " + C.YARDS[a.yard].toLowerCase(), heightBadge, hs, [res.height.text], c.heightSrc));
    var sightTitle = a.corner ? "Corner lot: sight triangle" : "Sight lines at corners and driveways";
    cards.appendChild(card(sightTitle, a.corner ? "Check this" : "", "check", [c.sight], [c.sightSrc]));
    if (res.material.length) { cards.appendChild(card("Material notes", "", "note", res.material, c.materialSrc)); }
    if (res.pool) { cards.appendChild(card("Pool barrier", res.pool.status === "over" ? "Too short" : "Check this", res.pool.status, [res.pool.text], [res.pool.src])); }
    if (a.hoa) { cards.appendChild(card("HOA", "Check this", "check", ["An HOA can be stricter than the city about height, style, color and placement. Get written approval before you sign or dig."], [])); }
    cards.appendChild(card("Call 811 before you dig", "Required step", "note",
      ["Contact Colorado 811 at least three business days before digging. It is free. It does not mark privately owned lines, such as many sprinkler or garage lines.", "Dig only by hand within 18 inches of a utility mark, if at all."],
      [{ url: R.LINKS.c811, label: "Colorado 811" }, { url: R.LINKS.c811Home, label: "What homeowners need to know" }]));

    var confirm = $("confirm");
    confirm.textContent = "";
    var strong = el("strong", "Rules change. Confirm with the city before you build. ");
    confirm.appendChild(strong);
    confirm.appendChild(document.createTextNode(c.phone + " "));
    var a1 = el("a", c.page.label);
    a1.href = c.page.url; a1.rel = "noopener nofollow";
    confirm.appendChild(a1);

    fillAssumptions(C.defaults(a.material, a.height, a.style));
    var est = C.estimate(a);
    drawEstimate(est);

    var ul = $("questions");
    ul.textContent = "";
    C.questions(a).forEach(function (q) { ul.appendChild(el("li", q)); });

    current = { a: a, res: res };
    setHidden(a, res, est);
    $("results").hidden = false;
    $("request").hidden = false;
  }

  function syncStyle() {
    var m = form.elements.material.value;
    var s = form.elements.design;
    if (m === "chain" || m === "metal") { s.value = "open"; } else if (m) { s.value = "solid"; }
    s.disabled = m === "chain";
  }
  form.elements.material.addEventListener("change", syncStyle);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var n = C.normalize(read());
    var err = $("tool-error");
    if (n.errors.length) { err.textContent = n.errors.join(" "); return; }
    err.textContent = "";
    render(n.answers);
    $("results-title").focus();
    $("results-title").scrollIntoView({ block: "start" });
  });

  /* If answers change after a result, hide it so old answers are never shown or sent. */
  form.addEventListener("change", function () {
    if (current) { current = null; $("results").hidden = true; $("request").hidden = true; }
  });

  $("assumptions").addEventListener("input", function () {
    if (!current) { return; }
    var est = C.estimate(current.a, assumptionValues());
    drawEstimate(est);
    setHidden(current.a, current.res, est);
  });

  $("print").addEventListener("click", function () { window.print(); });
})();
