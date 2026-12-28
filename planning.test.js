import test from "node:test";
import assert from "node:assert";
import {
  datumVan,
  telDagenOp,
  toonDag,
  standaardPlanning,
  controleerDag,
  voegDagToe,
  wijzigDag,
  verwijderDag,
  kiesTempo,
  berekenCapaciteit,
  redenNietMee,
  gemisteNamen,
  sorteerStraten,
  berekenMinuten,
  toonMinuten,
  maakPlanning,
  tekstSamenvatting,
  FOUT_DATUM,
  FOUT_UREN,
  FOUT_DUBBELE_DATUM,
  FOUT_TEMPO,
  GEEN_STRATEN,
  GEEN_DAGEN,
  GEEN_DEADLINE,
  GEEN_TEMPO,
  GEEN_GELDIGE_DAG,
  REDEN_VOOR_VANDAAG,
  REDEN_NA_DEADLINE,
  BRON_GESCHIEDENIS,
  BRON_ZELF
} from "./planning.js";
import { voorbeeldStraten } from "./straten.js";
import { voorbeeldGeschiedenis } from "./geschiedenis.js";

// Kerkstraat 120, Molenweg 200, Lindelaan 220 en Parkstraat 60
const straten = voorbeeldStraten();

// Twee dagen van 2 en 3 uur: aan 128 per uur 256 en 384 huizen
const dagen = [
  { id: 1, datum: "2027-01-04", uren: 2 },
  { id: 2, datum: "2027-01-05", uren: 3 }
];

// De planning van de voorbeelden: tempo 128, vandaag voor de dagen
function planning(gegevens) {
  return maakPlanning({
    straten, dagen, deadline: "2027-01-05", tempo: 128, gemist: [], vandaag: "2027-01-01",
    ...gegevens
  });
}

// Alleen de huizen van de straten per dag, bv. [[220], [200, 120, 60]]
function huizenPerDag(resultaat) {
  return resultaat.dagen.map((dag) => dag.straten.map((straat) => straat.huizen));
}

// --- Datums ---

test("om 00.30 uur lokale tijd is het al de nieuwe dag", () => {
  // toISOString zou in België hier nog 2026-12-29 geven (UTC)
  assert.strictEqual(datumVan(new Date(2026, 11, 30, 0, 30).getTime()), "2026-12-30");
});

test("om 23.59 uur lokale tijd is het nog dezelfde dag", () => {
  assert.strictEqual(datumVan(new Date(2026, 11, 30, 23, 59).getTime()), "2026-12-30");
});

test("datum met één cijfer krijgt een nul vooraan", () => {
  assert.strictEqual(datumVan(new Date(2027, 0, 5, 12, 0).getTime()), "2027-01-05");
});

test("dagen optellen over het einde van een maand en een jaar", () => {
  assert.strictEqual(telDagenOp("2026-12-30", 1), "2026-12-31");
  assert.strictEqual(telDagenOp("2026-12-30", 2), "2027-01-01");
  assert.strictEqual(telDagenOp("2027-01-31", 1), "2027-02-01");
  assert.strictEqual(telDagenOp("2027-02-28", 1), "2027-03-01");
});

test("een datum verschijnt als dd/mm/jjjj", () => {
  assert.strictEqual(toonDag("2027-01-05"), "05/01/2027");
});

test("eerste gebruik met 30 december 2026 als vandaag", () => {
  assert.deepStrictEqual(standaardPlanning("2026-12-30"), {
    dagen: [
      { id: 1, datum: "2026-12-31", uren: 3 },
      { id: 2, datum: "2027-01-01", uren: 3 }
    ],
    deadline: "2027-01-01"
  });
});

// --- Dagen toevoegen, wijzigen en verwijderen ---

test("een geldige dag wordt toegevoegd met een nieuw id", () => {
  const resultaat = voegDagToe(dagen, { datum: "2027-01-06", uren: 2.5 });
  assert.strictEqual(resultaat.fout, null);
  assert.deepStrictEqual(resultaat.dagen[2], { id: 3, datum: "2027-01-06", uren: 2.5 });
});

test("uren moeten meer dan 0 en hoogstens 24 zijn", () => {
  for (const uren of [0, -1, 24.5, NaN, Infinity]) {
    assert.strictEqual(controleerDag(dagen, { datum: "2027-01-06", uren }, null), FOUT_UREN);
  }
  assert.strictEqual(controleerDag(dagen, { datum: "2027-01-06", uren: 24 }, null), null);
  assert.strictEqual(controleerDag(dagen, { datum: "2027-01-06", uren: 0.1 }, null), null);
});

test("zonder datum een melding", () => {
  assert.strictEqual(controleerDag(dagen, { datum: "", uren: 3 }, null), FOUT_DATUM);
});

test("elke datum maar één keer", () => {
  const resultaat = voegDagToe(dagen, { datum: "2027-01-04", uren: 1 });
  assert.strictEqual(resultaat.fout, FOUT_DUBBELE_DATUM);
  assert.strictEqual(resultaat.dagen, dagen);
});

test("een dag wijzigen mag zijn eigen datum houden", () => {
  const resultaat = wijzigDag(dagen, 1, { datum: "2027-01-04", uren: 4 });
  assert.strictEqual(resultaat.fout, null);
  assert.deepStrictEqual(resultaat.dagen[0], { id: 1, datum: "2027-01-04", uren: 4 });
});

test("een dag wijzigen naar de datum van een andere dag mag niet", () => {
  const resultaat = wijzigDag(dagen, 1, { datum: "2027-01-05", uren: 4 });
  assert.strictEqual(resultaat.fout, FOUT_DUBBELE_DATUM);
  assert.strictEqual(resultaat.dagen, dagen);
});

test("een dag verwijderen", () => {
  assert.deepStrictEqual(verwijderDag(dagen, 1).dagen, [dagen[1]]);
});

// --- Tempo ---

test("zonder eigen tempo het tempo uit de geschiedenis", () => {
  assert.deepStrictEqual(kiesTempo("", 128), { tempo: 128, bron: BRON_GESCHIEDENIS, fout: null });
});

test("een zelf ingevuld tempo wint", () => {
  assert.deepStrictEqual(kiesTempo("100", 128), { tempo: 100, bron: BRON_ZELF, fout: null });
});

test("geen tempo of tempo 0 in de geschiedenis: geen tempo", () => {
  assert.deepStrictEqual(kiesTempo("", null), { tempo: null, bron: null, fout: null });
  assert.deepStrictEqual(kiesTempo("", 0), { tempo: null, bron: null, fout: null });
});

test("een tempo moet een geheel getal van 1 of meer zijn", () => {
  for (const tekst of ["0", "-5", "12.5", "abc"]) {
    assert.deepStrictEqual(kiesTempo(tekst, 128), { tempo: null, bron: BRON_ZELF, fout: FOUT_TEMPO });
  }
});

// --- Regel 1: capaciteit ---

test("capaciteit in huizen, naar beneden afgerond", () => {
  assert.strictEqual(berekenCapaciteit(2, 128), 256);
  assert.strictEqual(berekenCapaciteit(3, 128), 384);
  assert.strictEqual(berekenCapaciteit(2.5, 100), 250);
  assert.strictEqual(berekenCapaciteit(1, 7), 7);
  assert.strictEqual(berekenCapaciteit(0.5, 7), 3);
});

test("2,3 uur aan 100 per uur is 230, niet 229", () => {
  assert.strictEqual(berekenCapaciteit(2.3, 100), 230);
});

// --- Regel 2: welke dagen tellen mee ---

test("vandaag en de deadline tellen mee", () => {
  assert.strictEqual(redenNietMee("2027-01-01", "2027-01-01", "2027-01-05"), null);
  assert.strictEqual(redenNietMee("2027-01-05", "2027-01-01", "2027-01-05"), null);
});

test("een dag voor vandaag of na de deadline telt niet mee", () => {
  assert.strictEqual(redenNietMee("2026-12-31", "2027-01-01", "2027-01-05"), REDEN_VOOR_VANDAAG);
  assert.strictEqual(redenNietMee("2027-01-06", "2027-01-01", "2027-01-05"), REDEN_NA_DEADLINE);
});

test("een dag die niet meetelt blijft in de planning met de reden", () => {
  const resultaat = planning({
    dagen: [...dagen, { id: 3, datum: "2026-12-31", uren: 8 }, { id: 4, datum: "2027-01-09", uren: 8 }]
  });
  assert.deepStrictEqual(
    resultaat.dagen.map((dag) => [dag.datum, dag.reden]),
    [
      ["2026-12-31", REDEN_VOOR_VANDAAG],
      ["2027-01-04", null],
      ["2027-01-05", null],
      ["2027-01-09", REDEN_NA_DEADLINE]
    ]
  );
  // Ze krijgen geen straten, ook al hebben ze veel uren
  assert.deepStrictEqual(huizenPerDag(resultaat), [[], [220], [200, 120, 60], []]);
});

// --- Regel 3: volgorde ---

test("de gemiste straten van de nieuwste ronde", () => {
  // De nieuwste voorbeeldronde (22/12) miste Parkstraat
  assert.deepStrictEqual(gemisteNamen(voorbeeldGeschiedenis()), ["Parkstraat"]);
  assert.deepStrictEqual(gemisteNamen([]), []);
});

test("eerst gemiste straten, dan de meeste huizen eerst", () => {
  const volgorde = sorteerStraten(straten, ["Parkstraat"]).map((straat) => straat.naam);
  assert.deepStrictEqual(volgorde, ["Parkstraat", "Lindelaan", "Molenweg", "Kerkstraat"]);
});

test("bij evenveel huizen de volgorde van de lijst", () => {
  const lijst = [
    { id: 1, naam: "Astraat", gemeente: "Voorbeeldgemeente", huizen: 50 },
    { id: 2, naam: "Bstraat", gemeente: "Voorbeeldgemeente", huizen: 80 },
    { id: 3, naam: "Cstraat", gemeente: "Voorbeeldgemeente", huizen: 50 }
  ];
  assert.deepStrictEqual(sorteerStraten(lijst, []).map((straat) => straat.id), [2, 1, 3]);
});

test("twee straten met dezelfde naam krijgen allebei voorrang", () => {
  const lijst = [
    { id: 1, naam: "Kerkstraat", gemeente: "Voorbeeldgemeente", huizen: 10 },
    { id: 2, naam: "Molenweg", gemeente: "Voorbeeldgemeente", huizen: 300 },
    { id: 3, naam: "Kerkstraat", gemeente: "Andere gemeente", huizen: 20 }
  ];
  const gesorteerd = sorteerStraten(lijst, ["Kerkstraat"]);
  assert.deepStrictEqual(gesorteerd.map((straat) => straat.id), [3, 1, 2]);
  assert.deepStrictEqual(gesorteerd.map((straat) => straat.gemist), [true, true, false]);
});

// --- Regels 4 en 5: de voorbeelden ---

test("voorbeeld zonder gemiste straten: alles past", () => {
  const resultaat = planning({});
  assert.strictEqual(resultaat.fout, null);
  assert.deepStrictEqual(huizenPerDag(resultaat), [[220], [200, 120, 60]]);
  assert.deepStrictEqual(resultaat.pastNiet, []);
  assert.strictEqual(resultaat.huizenNietGepast, 0);
  assert.strictEqual(tekstSamenvatting(resultaat), "Alles past in de planning");
});

test("voorbeeld met de straat van 60 gemist: de straat van 200 past niet", () => {
  const resultaat = planning({ gemist: ["Parkstraat"] });
  assert.deepStrictEqual(huizenPerDag(resultaat), [[60, 120], [220]]);
  assert.deepStrictEqual(resultaat.pastNiet.map((straat) => straat.naam), ["Molenweg"]);
  assert.strictEqual(resultaat.huizenNietGepast, 200);
  assert.strictEqual(tekstSamenvatting(resultaat), "200 huizen passen niet in de planning");
  assert.strictEqual(resultaat.dagen[0].straten[0].gemist, true);
  assert.strictEqual(resultaat.dagen[0].straten[1].gemist, false);
});

test("de dagen worden op datum gezet, niet in de volgorde van de lijst", () => {
  const resultaat = planning({ dagen: [dagen[1], dagen[0]] });
  assert.deepStrictEqual(resultaat.dagen.map((dag) => dag.id), [1, 2]);
  assert.deepStrictEqual(huizenPerDag(resultaat), [[220], [200, 120, 60]]);
});

test("een straat wordt nooit gesplitst", () => {
  // 2 dagen van 1 uur aan 100: samen 200 plaatsen, maar 150 past op geen enkele dag
  const resultaat = planning({
    straten: [{ id: 1, naam: "Kerkstraat", gemeente: "Voorbeeldgemeente", huizen: 150 }],
    dagen: [{ id: 1, datum: "2027-01-04", uren: 1 }, { id: 2, datum: "2027-01-05", uren: 1 }],
    tempo: 100
  });
  assert.deepStrictEqual(huizenPerDag(resultaat), [[], []]);
  assert.strictEqual(resultaat.huizenNietGepast, 150);
});

test("1 huis dat niet past", () => {
  const resultaat = planning({
    straten: [{ id: 1, naam: "Kerkstraat", gemeente: "Voorbeeldgemeente", huizen: 1 }],
    dagen: [{ id: 1, datum: "2027-01-04", uren: 0.001 }]
  });
  assert.strictEqual(tekstSamenvatting(resultaat), "1 huis past niet in de planning");
});

// --- Regel 6: geschatte tijd ---

test("geschatte tijd in minuten, naar boven afgerond", () => {
  assert.strictEqual(berekenMinuten(220, 128), 104);
  assert.strictEqual(berekenMinuten(380, 128), 179);
  assert.strictEqual(berekenMinuten(128, 128), 60);
  assert.strictEqual(berekenMinuten(0, 128), 0);
});

test("de geschatte tijd per dag in de planning", () => {
  assert.deepStrictEqual(planning({}).dagen.map((dag) => [dag.huizen, dag.minuten]), [[220, 104], [380, 179]]);
});

test("tijd in uren en minuten, onder een uur alleen minuten", () => {
  assert.strictEqual(toonMinuten(104), "1 u 44 min");
  assert.strictEqual(toonMinuten(179), "2 u 59 min");
  assert.strictEqual(toonMinuten(44), "44 min");
  assert.strictEqual(toonMinuten(0), "0 min");
});

// --- Edge cases: geen planning ---

test("geen straten: een tekst en geen planning", () => {
  const resultaat = planning({ straten: [] });
  assert.strictEqual(resultaat.fout, GEEN_STRATEN);
  assert.strictEqual(tekstSamenvatting(resultaat), GEEN_STRATEN);
  assert.deepStrictEqual(huizenPerDag(resultaat), [[], []]);
});

test("geen dagen: een tekst en geen planning", () => {
  assert.strictEqual(planning({ dagen: [] }).fout, GEEN_DAGEN);
});

test("geen deadline: een tekst en geen planning", () => {
  assert.strictEqual(planning({ deadline: "" }).fout, GEEN_DEADLINE);
});

test("geen tempo: een tekst en geen planning", () => {
  assert.strictEqual(planning({ tempo: null }).fout, GEEN_TEMPO);
});

test("geen geldige dag: een tekst, de dagen blijven met hun reden", () => {
  const resultaat = planning({ vandaag: "2027-01-06" });
  assert.strictEqual(resultaat.fout, GEEN_GELDIGE_DAG);
  assert.deepStrictEqual(resultaat.dagen.map((dag) => dag.reden), [REDEN_VOOR_VANDAAG, REDEN_VOOR_VANDAAG]);
});

test("een deadline voor vandaag: geen geldige dag", () => {
  assert.strictEqual(planning({ deadline: "2026-12-31" }).fout, GEEN_GELDIGE_DAG);
});

test("eerste gebruik: alles past met de voorbeeldstraten en -rondes", () => {
  // Tempo 128 en Parkstraat gemist: dag 1 Parkstraat en Lindelaan (280),
  // dag 2 Molenweg en Kerkstraat (320)
  const standaard = standaardPlanning("2026-12-30");
  const resultaat = maakPlanning({
    straten,
    dagen: standaard.dagen,
    deadline: standaard.deadline,
    tempo: 128,
    gemist: gemisteNamen(voorbeeldGeschiedenis()),
    vandaag: "2026-12-30"
  });
  assert.deepStrictEqual(huizenPerDag(resultaat), [[60, 220], [200, 120]]);
  assert.strictEqual(tekstSamenvatting(resultaat), "Alles past in de planning");
});
