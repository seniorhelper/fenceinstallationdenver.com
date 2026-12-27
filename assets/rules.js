/* City fence rules, read from each city's own pages and code. Checked December 2026.
   Heights are in inches. Nothing here replaces a call to the city. */
(function (root) {
  "use strict";
  var CHECKED = "December 2026";

  var DEN = "https://denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Community-Planning-and-Development/";
  var L = {
    denFence: DEN + "Plan-Review-Permits-and-Inspections/Zoning-Permits/Apply-for-Commercial-Zoning-Permits/Fences-and-Walls",
    denPermits: DEN + "Plan-Review-Permits-and-Inspections/Single-Family-and-Duplex-Projects/Permitting-Process/Do-I-Need-Permits",
    denZoning: "https://denvergov.org/files/assets/public/v/12/community-planning-and-development/documents/zoning/denver-zoning-code/denver_zoning_code_article10_design_standards.pdf",
    denBuild: "https://denvergov.org/files/assets/public/v/3/community-planning-and-development/documents/ds/building-codes/2025_denver_building_code.pdf",
    denHistoric: DEN + "Landmark-Preservation/Landmark-Reviews-and-Demolition/Landmark-Design-Review/Fences-Retaining-Walls-Site-Work-Design-Review",
    aurCode: "https://aurora.municipal.codes/UDO/146-4.7.9",
    aurBook: "https://www.auroragov.org/common/pages/GetFile.ashx?key=hSktAVfX",
    lkwPage: "https://www.lakewoodco.gov/City-Hall/Departments/Sustainability-and-Community-Development/Do-you-need-to-repair-your-fence",
    lkwCode: "https://www.lakewoodco.gov/files/assets/public/v/1/planning/zoning-code-updates/approved-2025/approved-article-6.pdf",
    lkwPool: "https://www.lakewoodco.gov/files/assets/public/v/2/public-works/pdfs/engineering/2023-residential-pool-and-hot-tub-requirements.pdf",
    arv: "https://www.arvadaco.gov/346/Fences",
    wmPage: "https://www.westminsterco.gov/978/Resources",
    wmCode: "https://library.municode.com/co/westminster/codes/code_of_ordinances?nodeId=COOR_TITXILADEGRPR_CH4ZO_11-4-6SPRE",
    thFlyer: "https://www.thorntonco.gov/media/file/residential-fence-information",
    th311: "https://thorntonco.qscend.com/311/knowledgebase/article/725",
    thList: "https://www.thorntonco.gov/media/file/required-building-permit",
    thCompliance: "https://www.thorntonco.gov/city-services/code-compliance",
    cenPage: "https://centennialco.gov/Online-Services/Apply-for-a-Fence-Permit",
    cenCode: "https://library.municode.com/co/centennial/codes/municipal_code?nodeId=CEMUCO_CH12LADECO_ART3DEST_DIV3-6SUREDEST_S12-3-602FEGAWAHE",
    ltn: "https://www.littletonco.gov/Building-Development/Permits-Review-Guides-and-Requirements/Fence-Requirements",
    eng: "https://www.englewoodco.gov/Documents/City%20Departments/Community%20Development/Zoning%20and%20Development/Tiltes/Residential%20Fences%2011623.pdf",
    c811: "https://colorado811.org/",
    c811Home: "https://colorado811.org/residential-digging/what-you-need-to-know"
  };

  function src(url, label) { return { url: url, label: label }; }
  function ft(inches) {
    var f = Math.floor(inches / 12), i = inches - f * 12;
    return i ? (inches + " inches") : (f + " feet");
  }
  /* Simple limit check. */
  function cap(a, max, note) {
    var over = a.height > max;
    return {
      status: over ? "over" : "ok",
      text: (over ? "Taller than the limit. " : "Within the limit. ") +
        "The limit here is " + ft(max) + "." + (note ? " " + note : "")
    };
  }
  function need(text) { return { status: "check", text: text }; }
  function notAllowed(text) { return { status: "over", text: text }; }
  function yes(text) { return { status: "yes", text: text }; }
  function no(text) { return { status: "no", text: text }; }
  function ask(text) { return { status: "check", text: text }; }

  var CITIES = {
    denver: {
      name: "Denver (City and County)",
      phone: "Call 3-1-1 in Denver, or 720-913-1311 from outside the city.",
      page: src(L.denFence, "Denver: Fences and Walls"),
      height: function (a) {
        if (a.yard === "front") {
          return cap(a, 48, "Front yard means forward of the home's street-facing front. A taller fence needs an over-height approval. Historic districts also require it to be more than 50% open.");
        }
        return cap(a, 72, "This applies flush with or behind the home's street-facing front. The city can approve up to 2 feet more after review.");
      },
      permit: function (a) {
        var t;
        if (a.height > 96) { t = yes("Plan on both a zoning permit and a building permit. A fence this tall also needs special approval."); }
        else if (a.height > 72) { t = yes("A zoning permit with over-height review is needed."); }
        else if (a.height > 48) { t = yes("A zoning permit is needed for a new fence over 4 feet and up to 6 feet. A post-hole fence up to 8 feet does not need a building permit."); }
        else { t = no("No zoning permit for a new fence 4 feet or lower, unless the home is in a historic district or next to a parkway. Those need one at any height."); }
        if (a.pool) { t = yes(t.text + " A fence that is a pool barrier also needs a building permit."); }
        return t;
      },
      permitSrc: [src(L.denPermits, "Denver: Do I need permits?"), src(L.denBuild, "Denver Building Code 2025")],
      heightSrc: [src(L.denFence, "Denver: Fences and Walls"), src(L.denZoning, "Denver Zoning Code 10.5.5")],
      sight: "Any fence inside a sight triangle (at street, alley or driveway corners) needs approval from the Department of Transportation and Infrastructure.",
      sightSrc: src(L.denZoning, "Denver Zoning Code 10.5.5.1.A"),
      materials: {
        vinyl: "Vinyl is not named in Denver's list of fence materials (wood, composite, masonry, metal bars, concrete, chain link or wire). The city can approve similar materials. Ask before you buy. Most historic districts do not allow vinyl."
        ,
        chain: "Chain link is on Denver's material list. Most historic districts do not allow it."
      },
      materialSrc: [src(L.denZoning, "Denver Zoning Code 10.5.5.1.E"), src(L.denHistoric, "Denver: historic district fences")],
      pool: { min: 60, text: "Denver's 2025 building code sets a pool barrier at least 60 inches tall, and the barrier fence needs a permit. It has more rules for gaps and gates.", src: src(L.denBuild, "Denver Building Code 2025, pool barriers") }
    },

    aurora: {
      name: "Aurora",
      phone: "Aurora Permit Counter: 303-739-7420.",
      page: src(L.aurCode, "Aurora fence code 4.7.9"),
      height: function (a) {
        if (a.yard === "front") { return cap(a, 42, "Aurora also limits front-yard fence designs. Check the code."); }
        if (a.corner && a.height > 42 && a.height <= 72) {
          return need("Side and rear yards allow 6 feet. Aurora's table also has a corner lot row with a 42-inch limit. Ask the city how it applies to your street side.");
        }
        return cap(a, 72, "Along arterial or collector streets the limit can be 8 feet.");
      },
      permit: function (a) {
        if (a.height > 84) { return yes("Aurora's home improvement handbook says fences over 7 feet need a permit."); }
        return no("Aurora's home improvement handbook says no fence permit is needed for new or replacement fences 7 feet or lower. The fence must still follow the code.");
      },
      permitSrc: [src(L.aurBook, "Aurora home improvement handbook")],
      heightSrc: [src(L.aurCode, "Aurora fence code, Table 4.7-4")],
      sight: "Fences must meet Aurora's sight triangle rules. The fence code says corner lot fences need a 45 degree angle if they sit inside the 30-foot sight triangle.",
      sightSrc: src(L.aurCode, "Aurora fence code 4.7.9.C"),
      materials: {
        vinyl: "Vinyl is not on Aurora's list of acceptable fence materials, and the street-side list says composite wood \"not including vinyl\". Ask the city before you buy.",
        all: "Aurora uses different material lists for street-facing and inside property lines. Confirm your material for each side."
      },
      materialSrc: [src(L.aurCode, "Aurora fence code 4.7.9.D to J")]
    },

    lakewood: {
      name: "Lakewood",
      phone: "Lakewood Planner of the Day: 303-987-7571.",
      page: src(L.lkwPage, "Lakewood: fence rules"),
      height: function (a) {
        if (a.yard === "front") {
          if (a.style === "solid") { return notAllowed("A solid fence is not allowed in the front yard. It must be at least 50% open and no taller than 4 feet."); }
          return cap(a, 48, "It must also be at least 50% open.");
        }
        return cap(a, 72, "Solid fences are allowed. Some fences along arterial streets and U.S. 6 or 285 may be 8 feet.");
      },
      permit: function (a) {
        if (a.length > 8) { return yes("Lakewood requires a fence permit when more than 8 linear feet of fence is built, replaced, repaired or changed."); }
        return ask("Small jobs of 8 feet or less may not need a permit. Lakewood's code and web page word the exception a little differently. Ask the city.");
      },
      permitSrc: [src(L.lkwPage, "Lakewood: fence rules"), src(L.lkwCode, "Lakewood zoning code, Article 6")],
      heightSrc: [src(L.lkwCode, "Lakewood zoning code 17.6.6.2")],
      sight: "A 4-foot fence that is at least 50% open may be allowed inside a vision clearance triangle only with Traffic Engineering approval. Fences also must sit at least 2 feet back from the sidewalk.",
      sightSrc: src(L.lkwCode, "Lakewood zoning code 17.6.6.3"),
      materials: { all: "Lakewood's code says the finished side must face a public street or public space." },
      materialSrc: [src(L.lkwCode, "Lakewood zoning code 17.6.6")],
      pool: { min: 48, text: "Lakewood requires a lockable cover or a fenced yard. A pool fence must be at least 48 inches, with rules for gaps, gate latches and window alarms.", src: src(L.lkwPool, "Lakewood pool and hot tub handout") }
    },

    arvada: {
      name: "Arvada",
      phone: "Arvada Planning: 720-898-7435.",
      page: src(L.arv, "Arvada: Fences"),
      height: function (a) {
        var note = "This is for most residential zones. Check your zoning district.";
        if (a.yard === "front") {
          return cap(a, a.style === "open" ? 48 : 36, (a.style === "open" ? "The 4-foot limit needs a fence at least 50% see-through. " : "A fence at least 50% see-through may be 4 feet. ") + note);
        }
        if (a.corner && a.height > (a.style === "open" ? 48 : 36) && a.height <= 72) {
          return need("On a street side, the limit is 3 feet (4 feet if 50% see-through). It can be 6 feet if set back at least 6 feet from the property line or the back of the sidewalk. Inside side and rear setbacks allow 6 feet.");
        }
        return cap(a, 72, "Fences over 4 feet must be at or behind the front of the building. " + note);
      },
      permit: function (a) {
        return yes("Arvada requires a permit for all fencing, at any height." + (a.height > 72 ? " Over 6 feet also gets a plan review, and most need an engineer letter." : ""));
      },
      permitSrc: [src(L.arv, "Arvada: Fences")],
      heightSrc: [src(L.arv, "Arvada Table 4-7-2-1")],
      sight: "Fences may not block intersection sight distance triangles. Solid fences 3 to 8 feet tall must be at least 8 feet from the street flowline and 5 feet from sidewalks and trails.",
      sightSrc: src(L.arv, "Arvada: Fences"),
      materials: { all: "If the home is in an Arvada wildfire zone, fencing near the house must be noncombustible or ignition-resistant. Check the city's wildfire map." },
      materialSrc: [src(L.arv, "Arvada: Fences")]
    },

    westminster: {
      name: "Westminster",
      phone: "Westminster Building Division: 303-658-2075.",
      page: src(L.wmPage, "Westminster: fence permits"),
      height: function (a) {
        if (a.yard === "front") {
          var iron = a.style === "open" && (a.material === "metal" || a.material === "chain");
          return cap(a, iron ? 42 : 36, "In front of the front building line or setback. Ornamental iron or woven wire more than 50% open may be 42 inches.");
        }
        return cap(a, 72, "Side and rear yards behind the front building line. Planned developments can differ.");
      },
      permit: function () { return yes("A permit is always required for a new fence. A like-for-like replacement does not need one. Changing height, location or material does."); },
      permitSrc: [src(L.wmPage, "Westminster: resources")],
      heightSrc: [src(L.wmCode, "Westminster code 11-4-6(P)")],
      sight: "No fence may block drivers' view. The city's traffic engineer decides, and the city's design standards apply inside sight triangles.",
      sightSrc: src(L.wmCode, "Westminster code 11-4-6(P)(7)"),
      materials: { all: "Westminster bans electric fences and limits barbed wire." },
      materialSrc: [src(L.wmCode, "Westminster code 11-4-6(P)(6)")],
      pool: { min: null, text: "Westminster's code says fences and pools must also follow the building code the city has adopted. We did not confirm the pool barrier height. Ask the Building Division.", src: src(L.wmCode, "Westminster code 11-4-6(P)(1)") }
    },

    thornton: {
      name: "Thornton",
      phone: "Thornton City Development: 303-538-7295.",
      page: src(L.thFlyer, "Thornton: residential fence information"),
      height: function (a) {
        if (a.yard === "front") { return cap(a, 48, "Planned Development zones can differ."); }
        if (a.height > 72 && a.height <= 96) { return need("Side and rear yards allow 6 feet. Up to 8 feet may be allowed in some places, such as along arterial streets, with added approvals."); }
        return cap(a, 72, "Planned Development zones can differ.");
      },
      permit: function () {
        return ask("Plan on a permit and confirm it. Thornton's own pages do not agree: one says every new or replaced fence needs a building permit, one says fences over 30 inches, and others say only fences over 7 feet or inside a sight triangle.");
      },
      permitSrc: [src(L.thFlyer, "Fence flyer (all new fences)"), src(L.thCompliance, "Code compliance (over 30 inches)"), src(L.th311, "City 311 answer (over 7 feet)"), src(L.thList, "Permit list (over 7 feet)")],
      heightSrc: [src(L.thFlyer, "Thornton: residential fence information")],
      sight: "Fences over 2 feet 6 inches are not allowed in visibility triangles, which are usually at corners.",
      sightSrc: src(L.thFlyer, "Thornton: residential fence information"),
      materials: { all: "Thornton bans chicken wire, particle board or plywood where seen from a public street, and plastic netting or mesh." },
      materialSrc: [src(L.thFlyer, "Thornton: residential fence information")],
      pool: { min: null, text: "Thornton says pool properties have rules on fence type and need self-closing, self-latching gates. We did not confirm a current height. Ask the city.", src: src(L.thCompliance, "Thornton: code compliance") }
    },

    centennial: {
      name: "Centennial",
      phone: "Centennial Planning: 303-754-3308.",
      page: src(L.cenPage, "Centennial: fence permit"),
      height: function (a) {
        if (a.yard === "front") {
          if (a.style === "solid") { return notAllowed("A solid fence is not allowed in the front yard. It can be no more than 50% solid and no taller than 4 feet."); }
          return cap(a, 48, "It can be no more than 50% solid.");
        }
        return cap(a, 96, "This covers inside side, street side and rear yards.");
      },
      permit: function (a) {
        return yes("A permit is required for all new fences, and for replacements that change height, location or materials." + (a.height > 72 ? " Over 6 feet also needs a final inspection." : ""));
      },
      permitSrc: [src(L.cenPage, "Centennial: fence permit")],
      heightSrc: [src(L.cenCode, "Centennial code 12-3-602")],
      sight: "Fences may not sit inside required sight triangles or sight distance areas.",
      sightSrc: src(L.cenCode, "Centennial code 12-3-602 and 12-11-208"),
      materials: {
        chain: "Centennial allows chain link only in inside side yards and rear yards that do not face a street.",
        all: "The finished side must face any trail, open space, park or street."
      },
      materialSrc: [src(L.cenCode, "Centennial code 12-3-602.C")],
      pool: { min: 60, text: "Centennial requires pools and their deck area to be fully enclosed by a wall or fence at least 5 feet high.", src: src(L.cenCode, "Centennial code 12-3-605 (scroll to it)") }
    },

    littleton: {
      name: "Littleton",
      phone: "Littleton Permit Center: 303-795-3751.",
      page: src(L.ltn, "Littleton: fence requirements"),
      height: function (a) {
        if (a.yard === "front") {
          var open = a.corner ? "75%" : "50%";
          if (a.style === "solid") { return notAllowed("A solid fence is not allowed in the front yard. It must be at least " + open + " open and no taller than 4 feet."); }
          if (a.corner && a.height <= 48) { return need("The height is within 4 feet. On a corner lot the front-yard fence must be at least 75% open."); }
          return cap(a, 48, "It must be at least " + open + " open.");
        }
        return cap(a, 72, "Taller needs a variance from the Board of Adjustment.");
      },
      permit: function (a) {
        return yes("All fences need a building permit." + (a.height > 84 ? " Over 7 feet also needs stamped engineered drawings." : ""));
      },
      permitSrc: [src(L.ltn, "Littleton: fence requirements")],
      heightSrc: [src(L.ltn, "Littleton: fence requirements")],
      sight: "All fences must meet sight distance rules, and sit at least 2 feet back from sidewalks and public right-of-way.",
      sightSrc: src(L.ltn, "Littleton: fence requirements"),
      materials: {},
      pool: { min: 48, text: "Littleton says pools 24 inches or deeper must be fully enclosed by a fence at least 48 inches high.", src: src(L.ltn, "Littleton: fence requirements") }
    },

    englewood: {
      name: "Englewood",
      phone: "Englewood City Hall: 303-762-2300.",
      page: src(L.eng, "Englewood: residential fence handout"),
      height: function (a) {
        if (a.yard === "front") {
          if (a.style === "solid") { return cap(a, 36, "This is the limit for a solid front-yard fence."); }
          if (a.height > 48 && a.height <= 72) { return need("Up to 4 feet is allowed if at least 25% open. Up to 6 feet needs a decorative material and a 50% open design."); }
          return cap(a, 48, "Needs at least 25% open design. Decorative 50% open fences may be 6 feet.");
        }
        return cap(a, 72, "Behind the front building line.");
      },
      permit: function () { return yes("A building permit is required for a new fence, and for repair or replacement of more than 50% or 25 feet."); },
      permitSrc: [src(L.eng, "Englewood: residential fence handout")],
      heightSrc: [src(L.eng, "Englewood handout, UDC Table 8-6")],
      sight: "Fences must not interfere with sight distance rules (EMC 16-3-4.D.2). They must be at least 1 foot from a public sidewalk, and gates may not swing over it.",
      sightSrc: src(L.eng, "Englewood: residential fence handout"),
      materials: {
        vinyl: "Englewood limits vinyl, plastic or composite fence products in residential districts to a 50% open design. A solid vinyl privacy fence may not be allowed. Ask first.",
        composite: "Englewood limits vinyl, plastic or composite fence products in residential districts to a 50% open design. A solid composite fence may not be allowed. Ask first.",
        wood: "Englewood bans creosote or CCA-treated wood, plywood, fiberboard, railroad ties and salvage wood.",
        chain: "Englewood allows chain link but bans plastic slats or plastic weaving in it."
      },
      materialSrc: [src(L.eng, "Englewood: residential fence handout")]
    }
  };

  var api = { CHECKED: CHECKED, LINKS: L, CITIES: CITIES };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.FenceRules = api; }
})(this);
