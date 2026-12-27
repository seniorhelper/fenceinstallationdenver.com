/* Tool logic only: no page access, so it can be tested on its own. */
(function (root) {
  "use strict";
  var R = (typeof module !== "undefined" && module.exports) ? require("./rules.js") : root.FenceRules;

  var MATERIALS = { wood: "Wood", vinyl: "Vinyl", chain: "Chain link", metal: "Metal (steel or aluminum)", composite: "Composite" };
  var YARDS = { front: "Front yard", side: "Side yard", rear: "Back yard" };

  /* Planning starting points. Not a code and not a manufacturer spec. The visitor can edit them. */
  function defaults(material, height, style) {
    var spacing = { wood: 8, vinyl: 8, composite: 6, chain: 10, metal: 8 }[material] || 8;
    return {
      spacing: spacing,
      holeDia: 12,
      holeDepth: height > 72 ? 36 : 24,
      bagYield: 0.6,
      gateWidth: 4,
      picketWidth: 5.5,
      picketGap: style === "open" ? 5.5 : 0,
      extraPosts: 0,
      waste: 5
    };
  }

  function num(v, fallback, min, max) {
    var n = Number(v);
    if (v === "" || v === null || v === undefined || !isFinite(n)) { return fallback; }
    return Math.min(max, Math.max(min, n));
  }

  function estimate(a, over) {
    var d = defaults(a.material, a.height, a.style), o = over || {};
    var s = {
      spacing: num(o.spacing, d.spacing, 3, 12),
      holeDia: num(o.holeDia, d.holeDia, 6, 24),
      holeDepth: num(o.holeDepth, d.holeDepth, 12, 60),
      bagYield: num(o.bagYield, d.bagYield, 0.2, 1.5),
      gateWidth: num(o.gateWidth, d.gateWidth, 2, 16),
      picketWidth: num(o.picketWidth, d.picketWidth, 1, 12),
      picketGap: num(o.picketGap, d.picketGap, 0, 12),
      extraPosts: Math.round(num(o.extraPosts, d.extraPosts, 0, 100)),
      waste: num(o.waste, d.waste, 0, 25)
    };
    var gateFeet = a.gates * s.gateWidth;
    if (gateFeet >= a.length) { return { error: "Your gates are as long as the whole fence. Lower the gate count or width, or add length.", assumptions: s }; }
    var run = a.length - gateFeet;
    var sections = Math.ceil(run / s.spacing - 1e-9);
    var posts = sections + 1 + a.gates + s.extraPosts;
    var cubicFeet = posts * Math.PI * Math.pow(s.holeDia / 24, 2) * (s.holeDepth / 12);
    var bags = Math.ceil(cubicFeet / s.bagYield - 1e-9);
    var factor = 1 + s.waste / 100;
    var items = [["Posts", posts]];
    if (a.material === "wood") {
      var rails = a.height > 42 ? 3 : 2;
      items.push(["Rails (" + rails + " per section)", Math.ceil(sections * rails * factor - 1e-9)]);
      items.push(["Pickets", Math.ceil((run * 12) / (s.picketWidth + s.picketGap) * factor - 1e-9)]);
    } else if (a.material === "chain") {
      items.push(["Chain link fabric (feet)", Math.ceil(run * factor - 1e-9)]);
      items.push(["Top rail (feet)", Math.ceil(run * factor - 1e-9)]);
    } else {
      items.push(["Panels", sections]);
    }
    items.push(["Gates", a.gates]);
    items.push(["Bags of concrete", bags]);
    return { assumptions: s, run: run, sections: sections, posts: posts, bags: bags, items: items };
  }

  function normalize(raw) {
    var errors = [];
    var city = R.CITIES[raw.city] ? raw.city : "";
    if (!city) { errors.push("Choose your city."); }
    if (!YARDS[raw.yard]) { errors.push("Choose the yard."); }
    if (!MATERIALS[raw.material]) { errors.push("Choose a material."); }
    var height = Number(raw.height);
    if (!(height >= 24 && height <= 144)) { errors.push("Choose a fence height."); }
    var length = Number(raw.length);
    if (!(length >= 4 && length <= 5000)) { errors.push("Enter the fence length in feet (4 to 5000)."); }
    var gates = raw.gates === "" || raw.gates === undefined ? 0 : Number(raw.gates);
    if (!(gates >= 0 && gates <= 20 && Math.floor(gates) === gates)) { errors.push("Enter the number of gates (0 to 20)."); }
    var style = raw.style === "open" || raw.style === "solid" ? raw.style : ((raw.material === "chain" || raw.material === "metal") ? "open" : "solid");
    if (raw.material === "chain") { style = "open"; }
    return {
      errors: errors,
      answers: { city: city, yard: raw.yard, material: raw.material, style: style, height: height, length: length, gates: gates, corner: !!raw.corner, hoa: !!raw.hoa, pool: !!raw.pool }
    };
  }

  function questions(a) {
    var c = R.CITIES[a.city];
    var q = [
      "Do you pull the " + c.name.replace(/ \(.*\)/, "") + " permit if one is needed, and is the fee in the quote?",
      "Who files the Colorado 811 request, and will you show me the ticket number before digging?",
      "Where exactly will the fence go? How will you find the property line?",
      "What post material, spacing, hole depth and concrete are in this quote?",
      "What brand or grade of " + MATERIALS[a.material].toLowerCase() + " are you quoting?",
      "How will the fence follow slopes and clear sprinkler lines?",
      "Is tear-out and haul-away of the old fence included?",
      "Can you send a certificate of insurance and any license the city requires?",
      "What deposit do you ask for, when is the rest due, and what is the written warranty?"
    ];
    if (a.gates > 0) { q.push("What width, hardware and latch will the " + (a.gates === 1 ? "gate" : "gates") + " have?"); }
    if (a.corner) { q.push("How will you keep the fence out of the sight triangle at my corner?"); }
    if (a.hoa) { q.push("Will you wait for written HOA approval, and use the style and color the HOA requires?"); }
    if (a.pool) { q.push("Will the fence and gates meet the pool barrier rules, including self-closing, self-latching gates?"); }
    return q;
  }

  function evaluate(a) {
    var c = R.CITIES[a.city];
    var height = c.height(a);
    var permit = c.permit(a);
    var material = [];
    if (c.materials.all) { material.push(c.materials.all); }
    if (c.materials[a.material]) { material.unshift(c.materials[a.material]); }
    var pool = null;
    if (a.pool) {
      var p = c.pool;
      if (!p) {
        pool = { status: "check", text: "We did not confirm the pool barrier rule for this city. Ask the building department for the barrier height, gap and gate rules before you buy anything.", src: c.page };
      } else {
        var low = p.min !== null && a.height < p.min;
        pool = { status: low ? "over" : "check", text: (low ? "Your height is too short for a pool barrier here. " : "") + p.text, src: p.src };
      }
    }
    return { city: c, height: height, permit: permit, material: material, pool: pool };
  }

  function feet(inches) {
    if (inches > 96) { return "over 8 feet"; }
    return inches % 12 ? inches + " inches" : inches / 12 + " feet";
  }

  function summary(a, res, est) {
    var parts = [
      "City: " + res.city.name,
      "Yard: " + YARDS[a.yard],
      "Corner lot: " + (a.corner ? "yes" : "no"),
      "Height: " + feet(a.height),
      "Material: " + MATERIALS[a.material] + " (" + a.style + ")",
      "Length: " + a.length + " ft",
      "Gates: " + a.gates,
      "HOA: " + (a.hoa ? "yes" : "no"),
      "Pool: " + (a.pool ? "yes" : "no"),
      "Height result: " + res.height.status,
      "Permit result: " + res.permit.status
    ];
    if (est && !est.error) { parts.push("Estimate: " + est.posts + " posts, " + est.bags + " bags of concrete"); }
    return parts.join("; ");
  }

  var api = { MATERIALS: MATERIALS, YARDS: YARDS, defaults: defaults, normalize: normalize, estimate: estimate, evaluate: evaluate, questions: questions, summary: summary, feet: feet };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.FenceCalc = api; }
})(this);
