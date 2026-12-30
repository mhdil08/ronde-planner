// Tests zonder browser: een namaakopslag speelt localStorage.
// Alleen verzonnen namen, geen echte adressen.
import test from "node:test";
import assert from "node:assert";
import * as opslag from "./opslag.js";
import { voorbeeldStraten } from "./straten.js";
import { voorbeeldGeschiedenis } from "./geschiedenis.js";
import { standaardPlanning } from "./planning.js";

// De sleutels in localStorage. Alleen nodig om kapotte tekst klaar te zetten.
const SLEUTEL_STRATEN = "rondePlanner.straten";
const SLEUTEL_RONDE = "rondePlanner.ronde";
const SLEUTEL_INVOER = "rondePlanner.invoer";
const SLEUTEL_GESCHIEDENIS = "rondePlanner.geschiedenis";
const SLEUTEL_PLANNING = "rondePlanner.planning";

const VANDAAG = "2026-12-30";

// Een namaakopslag die werkt zoals localStorage. begin: { sleutel: tekst }
function namaakOpslag(begin = {}) {
  const gegevens = new Map(Object.entries(begin));
  return {
    gegevens,
    getItem: (sleutel) => (gegevens.has(sleutel) ? gegevens.get(sleutel) : null),
    setItem: (sleutel, waarde) => {
      gegevens.set(sleutel, String(waarde));
    },
    removeItem: (sleutel) => {
      gegevens.delete(sleutel);
    }
  };
}

// Een opslag die de browser blokkeert: elke vraag geeft een fout
function geblokkeerdeOpslag() {
  const weiger = () => {
    throw new DOMException("Access is denied for this document.", "SecurityError");
  };
  return { getItem: weiger, setItem: weiger, removeItem: weiger };
}

// Een volle opslag: lezen en verwijderen lukt, bewaren niet
function volleOpslag(begin = {}) {
  return {
    ...namaakOpslag(begin),
    setItem: () => {
      throw new DOMException("The quota has been exceeded.", "QuotaExceededError");
    }
  };
}

// Telt hoe vaak opslag.js meldt dat lezen of bewaren niet lukte
function telFouten() {
  const fouten = [];
  opslag.bijOpslagFout(() => fouten.push(true));
  return fouten;
}

// Een geldige straat en een geldige ronde uit de geschiedenis
const STRAAT = { id: 5, naam: "Beukenlaan", gemeente: "Voorbeeldgemeente", huizen: 45 };
const RONDE_IN_GESCHIEDENIS = {
  id: 1, datum: 1, werktijd: 4, gedaneHuizen: 600, totaalHuizen: 600, gemist: [],
  kilometers: 20, verbruik: 6, prijsPerLiter: 1.8, loon: 80
};

// Een lopende ronde met een lopende pauze
const LOPENDE_RONDE = {
  start: 1000, pauzes: [{ begin: 2000, einde: 3000 }, { begin: 4000, einde: null }],
  finish: null, klaar: [1]
};


// --- Eerste gebruik ---

test("eerste gebruik: de vier voorbeeldstraten", () => {
  assert.deepStrictEqual(opslag.haalStratenOp(namaakOpslag()), voorbeeldStraten());
});

test("eerste gebruik: de drie voorbeeldrondes", () => {
  assert.deepStrictEqual(opslag.haalGeschiedenisOp(namaakOpslag()), voorbeeldGeschiedenis());
});

test("eerste gebruik: geen ronde", () => {
  assert.strictEqual(opslag.haalRondeOp(namaakOpslag()), null);
});

test("eerste gebruik: de vier velden van Resultaat zijn leeg", () => {
  assert.deepStrictEqual(opslag.haalInvoerOp(namaakOpslag()), {
    kilometers: "", verbruik: "", prijsPerLiter: "", verdiendBedrag: ""
  });
});

test("eerste gebruik: morgen en overmorgen, deadline overmorgen, geen eigen tempo", () => {
  assert.deepStrictEqual(
    opslag.haalPlanningOp(VANDAAG, namaakOpslag()),
    { ...standaardPlanning(VANDAAG), tempo: "" }
  );
});


// --- Bewaren en na het herladen terugkrijgen ---

test("bewaarde straten komen terug", () => {
  const plaats = namaakOpslag();
  opslag.bewaarStraten([...voorbeeldStraten(), STRAAT], plaats);
  assert.deepStrictEqual(opslag.haalStratenOp(plaats), [...voorbeeldStraten(), STRAAT]);
});

test("alle straten verwijderd: na het herladen blijft de lijst leeg", () => {
  const plaats = namaakOpslag();
  opslag.bewaarStraten([], plaats);
  assert.deepStrictEqual(opslag.haalStratenOp(plaats), []);
});

test("bewaarde rondes komen terug, ook de voorbeeldrondes", () => {
  const plaats = namaakOpslag();
  const lijst = [RONDE_IN_GESCHIEDENIS, ...voorbeeldGeschiedenis()];
  opslag.bewaarGeschiedenis(lijst, plaats);
  assert.deepStrictEqual(opslag.haalGeschiedenisOp(plaats), lijst);
});

test("alle rondes verwijderd: na het herladen blijft de lijst leeg", () => {
  const plaats = namaakOpslag();
  opslag.bewaarGeschiedenis([], plaats);
  assert.deepStrictEqual(opslag.haalGeschiedenisOp(plaats), []);
});

test("een lopende ronde met een lopende pauze komt terug", () => {
  const plaats = namaakOpslag();
  opslag.bewaarRonde(LOPENDE_RONDE, plaats);
  assert.deepStrictEqual(opslag.haalRondeOp(plaats), LOPENDE_RONDE);
});

test("een gestopte ronde komt terug", () => {
  const plaats = namaakOpslag();
  const gestopt = { ...LOPENDE_RONDE, pauzes: [{ begin: 2000, einde: 3000 }], finish: 5000 };
  opslag.bewaarRonde(gestopt, plaats);
  assert.deepStrictEqual(opslag.haalRondeOp(plaats), gestopt);
});

test("een verwijderde ronde is na het herladen weg", () => {
  const plaats = namaakOpslag();
  opslag.bewaarRonde(LOPENDE_RONDE, plaats);
  opslag.verwijderRonde(plaats);
  assert.strictEqual(opslag.haalRondeOp(plaats), null);
});

test("een ronde van voor de vinkjes, zonder lijst klaar, komt terug", () => {
  const oud = { start: 1000, pauzes: [], finish: null };
  const plaats = namaakOpslag({ [SLEUTEL_RONDE]: JSON.stringify(oud) });
  assert.deepStrictEqual(opslag.haalRondeOp(plaats), oud);
});

test("de tekst van de vier velden komt terug, ook een leeg veld", () => {
  const plaats = namaakOpslag();
  const invoer = { kilometers: "", verbruik: "6", prijsPerLiter: "1.80", verdiendBedrag: "80" };
  opslag.bewaarInvoer(invoer, plaats);
  assert.deepStrictEqual(opslag.haalInvoerOp(plaats), invoer);
});

test("dagen, deadline en eigen tempo komen terug", () => {
  const plaats = namaakOpslag();
  const invoer = {
    dagen: [{ id: 1, datum: "2027-01-04", uren: 2.5 }], deadline: "2027-01-05", tempo: "100"
  };
  opslag.bewaarPlanning(invoer, plaats);
  assert.deepStrictEqual(opslag.haalPlanningOp(VANDAAG, plaats), invoer);
});


// --- Kapotte gegevens: bestaande regels ---

test("straten: geen geldige lijst geeft de voorbeeldstraten", () => {
  for (const tekst of ["{kapot", "{}", "42", "null"]) {
    const plaats = namaakOpslag({ [SLEUTEL_STRATEN]: tekst });
    assert.deepStrictEqual(opslag.haalStratenOp(plaats), voorbeeldStraten(), tekst);
  }
});

test("geschiedenis: geen geldige lijst geeft de voorbeeldrondes", () => {
  for (const tekst of ["{kapot", "{}", "42", "null"]) {
    const plaats = namaakOpslag({ [SLEUTEL_GESCHIEDENIS]: tekst });
    assert.deepStrictEqual(opslag.haalGeschiedenisOp(plaats), voorbeeldGeschiedenis(), tekst);
  }
});

test("ronde: kapotte tekst of geen start telt als geen ronde", () => {
  for (const tekst of ["{kapot", "null", JSON.stringify({ pauzes: [], finish: null })]) {
    const plaats = namaakOpslag({ [SLEUTEL_RONDE]: tekst });
    assert.strictEqual(opslag.haalRondeOp(plaats), null, tekst);
  }
});

test("invoer: kapotte tekst of een veld dat geen tekst is, wordt leeg", () => {
  const leeg = { kilometers: "", verbruik: "", prijsPerLiter: "", verdiendBedrag: "" };
  assert.deepStrictEqual(opslag.haalInvoerOp(namaakOpslag({ [SLEUTEL_INVOER]: "{kapot" })), leeg);
  const plaats = namaakOpslag({ [SLEUTEL_INVOER]: JSON.stringify({ kilometers: 20, verbruik: "6" }) });
  assert.deepStrictEqual(opslag.haalInvoerOp(plaats), { ...leeg, verbruik: "6" });
});

test("planning: een kapotte dag valt weg, de andere blijven", () => {
  const goed = { id: 1, datum: "2027-01-04", uren: 2.5 };
  const invoer = {
    dagen: [
      goed,
      null,
      { id: "x", datum: "2027-01-05", uren: 3 },
      { id: 3, datum: "05/01/2027", uren: 3 },
      { id: 4, datum: "2027-01-06", uren: "3" }
    ],
    deadline: "2027-01-06",
    tempo: ""
  };
  const plaats = namaakOpslag({ [SLEUTEL_PLANNING]: JSON.stringify(invoer) });
  assert.deepStrictEqual(opslag.haalPlanningOp(VANDAAG, plaats), { ...invoer, dagen: [goed] });
});

test("planning: een bewaarde dag volgt de regels van het formulier", () => {
  const goed = { id: 1, datum: "2027-01-04", uren: 2.5 };
  const vierentwintig = { id: 5, datum: "2027-01-08", uren: 24 };
  const invoer = {
    dagen: [
      goed,
      { id: 2, datum: "2027-01-05", uren: 0 },
      { id: 3, datum: "2027-01-06", uren: -1 },
      { id: 4, datum: "2027-01-07", uren: 30 },
      vierentwintig
    ],
    deadline: "2027-01-08",
    tempo: ""
  };
  const plaats = namaakOpslag({ [SLEUTEL_PLANNING]: JSON.stringify(invoer) });
  assert.deepStrictEqual(
    opslag.haalPlanningOp(VANDAAG, plaats),
    { ...invoer, dagen: [goed, vierentwintig] }
  );
});

test("planning: bij een dubbele datum blijft de eerste dag", () => {
  const eerste = { id: 1, datum: "2027-01-04", uren: 2.5 };
  const ander = { id: 3, datum: "2027-01-05", uren: 3 };
  const invoer = {
    dagen: [eerste, { id: 2, datum: "2027-01-04", uren: 4 }, ander],
    deadline: "2027-01-05",
    tempo: ""
  };
  const plaats = namaakOpslag({ [SLEUTEL_PLANNING]: JSON.stringify(invoer) });
  assert.deepStrictEqual(
    opslag.haalPlanningOp(VANDAAG, plaats),
    { ...invoer, dagen: [eerste, ander] }
  );
});

test("planning: een deadline met een foute vorm wordt leeg", () => {
  for (const deadline of ["05/01/2027", "morgen", "2027-1-5"]) {
    const invoer = { dagen: [], deadline, tempo: "" };
    const plaats = namaakOpslag({ [SLEUTEL_PLANNING]: JSON.stringify(invoer) });
    assert.deepStrictEqual(
      opslag.haalPlanningOp(VANDAAG, plaats),
      { ...invoer, deadline: "" },
      deadline
    );
  }
});

test("planning: een lege deadline blijft leeg", () => {
  const invoer = { dagen: [], deadline: "", tempo: "" };
  const plaats = namaakOpslag({ [SLEUTEL_PLANNING]: JSON.stringify(invoer) });
  assert.deepStrictEqual(opslag.haalPlanningOp(VANDAAG, plaats), invoer);
});

test("planning: kapotte tekst geeft de standaardplanning", () => {
  for (const tekst of ["{kapot", "{}", JSON.stringify({ dagen: [], tempo: "" })]) {
    const plaats = namaakOpslag({ [SLEUTEL_PLANNING]: tekst });
    assert.deepStrictEqual(
      opslag.haalPlanningOp(VANDAAG, plaats),
      { ...standaardPlanning(VANDAAG), tempo: "" },
      tekst
    );
  }
});


// --- Kapotte gegevens: nieuwe regels ---

test("straten: een kapot element valt weg, de andere blijven", () => {
  const plaats = namaakOpslag();
  opslag.bewaarStraten([
    null,
    STRAAT,
    { naam: "X" },
    { ...STRAAT, id: "6" },
    { ...STRAAT, id: 7, naam: "  " },
    { ...STRAAT, id: 8, gemeente: 42 },
    { ...STRAAT, id: 9, huizen: 0 },
    { ...STRAAT, id: 10, huizen: 12.5 }
  ], plaats);
  assert.deepStrictEqual(opslag.haalStratenOp(plaats), [STRAAT]);
});

test("straten: alleen kapotte elementen geeft een lege lijst, geen voorbeelden", () => {
  const plaats = namaakOpslag({ [SLEUTEL_STRATEN]: "[null]" });
  assert.deepStrictEqual(opslag.haalStratenOp(plaats), []);
});

test("geschiedenis: een kapot element valt weg, de andere blijven", () => {
  const plaats = namaakOpslag();
  opslag.bewaarGeschiedenis([
    null,
    RONDE_IN_GESCHIEDENIS,
    {},
    { ...RONDE_IN_GESCHIEDENIS, id: "2" },
    { ...RONDE_IN_GESCHIEDENIS, datum: null },
    { ...RONDE_IN_GESCHIEDENIS, werktijd: -1 },
    { ...RONDE_IN_GESCHIEDENIS, gedaneHuizen: 1.5 },
    { ...RONDE_IN_GESCHIEDENIS, totaalHuizen: -600 },
    { ...RONDE_IN_GESCHIEDENIS, kilometers: "20" },
    { ...RONDE_IN_GESCHIEDENIS, loon: -80 }
  ], plaats);
  assert.deepStrictEqual(opslag.haalGeschiedenisOp(plaats), [RONDE_IN_GESCHIEDENIS]);
});

test("geschiedenis: alleen kapotte elementen geeft een lege lijst, geen voorbeelden", () => {
  const plaats = namaakOpslag({ [SLEUTEL_GESCHIEDENIS]: "[null]" });
  assert.deepStrictEqual(opslag.haalGeschiedenisOp(plaats), []);
});

test("geschiedenis: een ronde zonder gemist blijft", () => {
  const { gemist, ...zonderGemist } = RONDE_IN_GESCHIEDENIS;
  const plaats = namaakOpslag();
  opslag.bewaarGeschiedenis([zonderGemist], plaats);
  assert.deepStrictEqual(opslag.haalGeschiedenisOp(plaats), [zonderGemist]);
});

test("geschiedenis: niet ingevulde bedragen (null) blijven", () => {
  const leeg = { ...RONDE_IN_GESCHIEDENIS, kilometers: null, verbruik: null, prijsPerLiter: null, loon: null };
  const plaats = namaakOpslag();
  opslag.bewaarGeschiedenis([leeg], plaats);
  assert.deepStrictEqual(opslag.haalGeschiedenisOp(plaats), [leeg]);
});

test("ronde: een kapotte pauze telt als geen ronde", () => {
  for (const pauzes of [
    [null],
    [{ begin: "x", einde: null }],
    [{ begin: 2000, einde: "x" }],
    [{ einde: 3000 }]
  ]) {
    const plaats = namaakOpslag();
    opslag.bewaarRonde({ ...LOPENDE_RONDE, pauzes }, plaats);
    assert.strictEqual(opslag.haalRondeOp(plaats), null, JSON.stringify(pauzes));
  }
});


// --- Lezen of bewaren lukt niet ---

test("geblokkeerde opslag: lezen geeft geen fout, maar wat het eerste gebruik geeft", () => {
  const plaats = geblokkeerdeOpslag();
  assert.deepStrictEqual(opslag.haalStratenOp(plaats), voorbeeldStraten());
  assert.deepStrictEqual(opslag.haalGeschiedenisOp(plaats), voorbeeldGeschiedenis());
  assert.strictEqual(opslag.haalRondeOp(plaats), null);
  assert.deepStrictEqual(opslag.haalInvoerOp(plaats), {
    kilometers: "", verbruik: "", prijsPerLiter: "", verdiendBedrag: ""
  });
  assert.deepStrictEqual(opslag.haalPlanningOp(VANDAAG, plaats), { ...standaardPlanning(VANDAAG), tempo: "" });
});

test("geblokkeerde opslag: bewaren en verwijderen geven geen fout", () => {
  const plaats = geblokkeerdeOpslag();
  opslag.bewaarStraten([STRAAT], plaats);
  opslag.bewaarRonde(LOPENDE_RONDE, plaats);
  opslag.verwijderRonde(plaats);
  opslag.bewaarInvoer({ kilometers: "20" }, plaats);
  opslag.bewaarGeschiedenis([RONDE_IN_GESCHIEDENIS], plaats);
  opslag.bewaarPlanning({ dagen: [], deadline: "", tempo: "" }, plaats);
});

test("geblokkeerde opslag: elk lezen meldt dat het niet lukte", () => {
  const plaats = geblokkeerdeOpslag();
  for (const lees of [
    () => opslag.haalStratenOp(plaats),
    () => opslag.haalGeschiedenisOp(plaats),
    () => opslag.haalRondeOp(plaats),
    () => opslag.haalInvoerOp(plaats),
    () => opslag.haalPlanningOp(VANDAAG, plaats)
  ]) {
    const fouten = telFouten();
    lees();
    assert.ok(fouten.length > 0, String(lees));
  }
});

test("geblokkeerde opslag: elk bewaren en verwijderen meldt dat het niet lukte", () => {
  const plaats = geblokkeerdeOpslag();
  for (const schrijf of [
    () => opslag.bewaarStraten([STRAAT], plaats),
    () => opslag.bewaarRonde(LOPENDE_RONDE, plaats),
    () => opslag.verwijderRonde(plaats),
    () => opslag.bewaarInvoer({ kilometers: "20" }, plaats),
    () => opslag.bewaarGeschiedenis([RONDE_IN_GESCHIEDENIS], plaats),
    () => opslag.bewaarPlanning({ dagen: [], deadline: "", tempo: "" }, plaats)
  ]) {
    const fouten = telFouten();
    schrijf();
    assert.ok(fouten.length > 0, String(schrijf));
  }
});

test("volle opslag: bewaren geeft geen fout, meldt het, en het oude blijft leesbaar", () => {
  const plaats = volleOpslag({ [SLEUTEL_STRATEN]: JSON.stringify([STRAAT]) });
  const fouten = telFouten();
  opslag.bewaarStraten([], plaats);
  opslag.bewaarGeschiedenis([RONDE_IN_GESCHIEDENIS], plaats);
  assert.strictEqual(fouten.length, 2);
  assert.deepStrictEqual(opslag.haalStratenOp(plaats), [STRAAT]);
});

test("lukt alles, dan meldt opslag.js niets", () => {
  const plaats = namaakOpslag();
  const fouten = telFouten();
  opslag.bewaarStraten([STRAAT], plaats);
  opslag.haalStratenOp(plaats);
  opslag.bewaarRonde(LOPENDE_RONDE, plaats);
  opslag.haalRondeOp(plaats);
  opslag.verwijderRonde(plaats);
  opslag.haalPlanningOp(VANDAAG, plaats);
  assert.deepStrictEqual(fouten, []);
});


// --- De parameter zelf ---

// Vervangt localStorage van Node even door wat lees() geeft.
// Node 22 heeft geen localStorage: dan wordt ze na de test weer verwijderd.
function metLocalStorage(lees, doe) {
  const origineel = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get: lees });
  try {
    return doe();
  } finally {
    if (origineel === undefined) {
      delete globalThis.localStorage;
    } else {
      Object.defineProperty(globalThis, "localStorage", origineel);
    }
  }
}

test("zonder parameter gebruikt opslag.js localStorage", () => {
  const plaats = namaakOpslag();
  metLocalStorage(() => plaats, () => {
    opslag.bewaarStraten([STRAAT]);
    assert.deepStrictEqual(opslag.haalStratenOp(), [STRAAT]);
  });
  assert.strictEqual(plaats.gegevens.get(SLEUTEL_STRATEN), JSON.stringify([STRAAT]));
});

test("zonder parameter: een geblokkeerde localStorage geeft geen fout", () => {
  // Zo blokkeert een browser: al het opvragen van localStorage geeft een fout
  const blokkeer = () => {
    throw new DOMException("Access is denied for this document.", "SecurityError");
  };
  metLocalStorage(blokkeer, () => {
    assert.deepStrictEqual(opslag.haalStratenOp(), voorbeeldStraten());
    assert.deepStrictEqual(opslag.haalGeschiedenisOp(), voorbeeldGeschiedenis());
    assert.strictEqual(opslag.haalRondeOp(), null);
    opslag.haalInvoerOp();
    opslag.haalPlanningOp(VANDAAG);
    opslag.bewaarStraten([STRAAT]);
    opslag.bewaarRonde(LOPENDE_RONDE);
    opslag.verwijderRonde();
    opslag.bewaarInvoer({ kilometers: "20" });
    opslag.bewaarGeschiedenis([RONDE_IN_GESCHIEDENIS]);
    opslag.bewaarPlanning({ dagen: [], deadline: "", tempo: "" });
  });
});

test("twee tabbladen: alleen sleutels van de app tellen", () => {
  assert.strictEqual(opslag.isSleutelVanApp(SLEUTEL_STRATEN), true);
  assert.strictEqual(opslag.isSleutelVanApp(SLEUTEL_RONDE), true);
  assert.strictEqual(opslag.isSleutelVanApp(SLEUTEL_PLANNING), true);
  assert.strictEqual(opslag.isSleutelVanApp("andereApp.straten"), false);
  assert.strictEqual(opslag.isSleutelVanApp("rondePlanner"), false);
  assert.strictEqual(opslag.isSleutelVanApp(""), false);
});

test("twee tabbladen: alles gewist in een ander tabblad (sleutel null) telt", () => {
  assert.strictEqual(opslag.isSleutelVanApp(null), true);
});
