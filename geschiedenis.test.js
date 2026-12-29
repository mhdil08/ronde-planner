import test from "node:test";
import assert from "node:assert";
import {
  maakGeschiedenisRonde,
  berekenUitkomst,
  berekenTempo,
  voegToe,
  verwijder,
  nieuwsteEerst,
  toonDatum,
  voorbeeldGeschiedenis,
  toonKorteDatum,
  maakGrafiek
} from "./geschiedenis.js";
import { voorbeeldStraten, verwijderStraat } from "./straten.js";
import { toonBedrag } from "./berekeningen.js";

// Een tijdstip op een vaste dag, bv. tijd("09:00")
function tijd(uur) {
  return new Date(`2027-01-02T${uur}`).getTime();
}

// Gestopte ronde van 9.00 tot 14.00 met een uur pauze: 4 uur werktijd.
// Kerkstraat (120) en Lindelaan (220) zijn klaar: 340 van 600 huizen.
function gestopteRonde() {
  return {
    start: tijd("09:00"),
    pauzes: [{ begin: tijd("12:00"), einde: tijd("13:00") }],
    finish: tijd("14:00"),
    klaar: [1, 3]
  };
}

const invoer = { kilometers: "20", verbruik: "6", prijsPerLiter: "1.80", verdiendBedrag: "80" };

// Een ronde voor de geschiedenis met alle bedragen ingevuld
function item(gegevens) {
  return {
    id: 1, datum: 1, werktijd: 4, gedaneHuizen: 600, totaalHuizen: 600, gemist: [],
    kilometers: 20, verbruik: 6, prijsPerLiter: 1.8, loon: 80,
    ...gegevens
  };
}

test("een gestopte ronde bewaart alleen de basisgegevens", () => {
  assert.deepStrictEqual(maakGeschiedenisRonde(gestopteRonde(), voorbeeldStraten(), invoer), {
    id: tijd("09:00"),
    datum: tijd("09:00"),
    werktijd: 4,
    gedaneHuizen: 340,
    totaalHuizen: 600,
    gemist: ["Molenweg", "Parkstraat"],
    kilometers: 20,
    verbruik: 6,
    prijsPerLiter: 1.8,
    loon: 80
  });
});

test("een eigen ronde is geen voorbeeld", () => {
  const nieuw = maakGeschiedenisRonde(gestopteRonde(), voorbeeldStraten(), invoer);
  assert.strictEqual(nieuw.voorbeeld, undefined);
});

test("lege bedragen worden null, de ronde wordt wel bewaard", () => {
  const leeg = { kilometers: "", verbruik: "", prijsPerLiter: "", verdiendBedrag: "" };
  const nieuw = maakGeschiedenisRonde(gestopteRonde(), voorbeeldStraten(), leeg);
  assert.strictEqual(nieuw.kilometers, null);
  assert.strictEqual(nieuw.verbruik, null);
  assert.strictEqual(nieuw.prijsPerLiter, null);
  assert.strictEqual(nieuw.loon, null);
  assert.strictEqual(nieuw.gedaneHuizen, 340);
});

test("een negatief bedrag wordt null", () => {
  const nieuw = maakGeschiedenisRonde(gestopteRonde(), voorbeeldStraten(), {
    ...invoer,
    kilometers: "-5"
  });
  assert.strictEqual(nieuw.kilometers, null);
});

test("een straat later verwijderen verandert een oude ronde niet", () => {
  const straten = voorbeeldStraten();
  const oud = maakGeschiedenisRonde(gestopteRonde(), straten, invoer);
  const kopie = structuredClone(oud);

  // Molenweg (id 2) verwijderen
  verwijderStraat(straten, 2);
  assert.deepStrictEqual(oud, kopie);
  assert.deepStrictEqual(oud.gemist, ["Molenweg", "Parkstraat"]);
});

test("uitkomst: percentage, netto winst en per uur opnieuw berekend", () => {
  const uitkomst = berekenUitkomst(item({ gedaneHuizen: 174 }));
  assert.strictEqual(uitkomst.percentage, 29);
  assert.strictEqual(toonBedrag(uitkomst.nettoWinst), "€ 77,84");
  assert.strictEqual(toonBedrag(uitkomst.perUur), "€ 19,46");
});

test("uitkomst zonder loon: geen netto winst en geen per uur", () => {
  const uitkomst = berekenUitkomst(item({ loon: null }));
  assert.strictEqual(uitkomst.nettoWinst, null);
  assert.strictEqual(uitkomst.perUur, null);
});

test("uitkomst zonder kilometers: geen netto winst", () => {
  assert.strictEqual(berekenUitkomst(item({ kilometers: null })).nettoWinst, null);
});

test("uitkomst met 0 werktijd: geen per uur", () => {
  const uitkomst = berekenUitkomst(item({ werktijd: 0 }));
  assert.strictEqual(toonBedrag(uitkomst.nettoWinst), "€ 77,84");
  assert.strictEqual(uitkomst.perUur, null);
});

test("uitkomst zonder huizen: geen percentage", () => {
  const uitkomst = berekenUitkomst(item({ gedaneHuizen: 0, totaalHuizen: 0 }));
  assert.strictEqual(uitkomst.percentage, null);
});

test("tempo: alle huizen samen gedeeld door alle werktijd samen", () => {
  const geschiedenis = [
    item({ gedaneHuizen: 600, werktijd: 4 }),
    item({ gedaneHuizen: 400, werktijd: 3 }),
    item({ gedaneHuizen: 540, werktijd: 5 })
  ];
  // 1540 / 12 = 128,33...
  assert.strictEqual(berekenTempo(geschiedenis), 128);
});

test("tempo: 110 huizen in 1,1 uur is 100, niet 99", () => {
  assert.strictEqual(berekenTempo([item({ gedaneHuizen: 110, werktijd: 1.1 })]), 100);
});

test("tempo zonder rondes: null", () => {
  assert.strictEqual(berekenTempo([]), null);
});

test("tempo met samen 0 werktijd: null", () => {
  const geschiedenis = [item({ werktijd: 0 }), item({ werktijd: 0 })];
  assert.strictEqual(berekenTempo(geschiedenis), null);
});

// Werktijd in uren uit een aantal seconden
function seconden(aantal) {
  return aantal / 3600;
}

test("tempo: een ronde van 7 seconden telt niet mee", () => {
  // Anders 600 huizen in 7 seconden: 308571 huizen per uur
  assert.strictEqual(berekenTempo([item({ gedaneHuizen: 600, werktijd: seconden(7) })]), null);
});

test("tempo: een ronde van 4 min 59 s telt niet mee", () => {
  assert.strictEqual(berekenTempo([item({ gedaneHuizen: 600, werktijd: seconden(299) })]), null);
});

test("tempo: een ronde van precies 5 minuten telt wel mee", () => {
  // 600 huizen in 5 minuten: 7200 huizen per uur
  assert.strictEqual(berekenTempo([item({ gedaneHuizen: 600, werktijd: seconden(300) })]), 7200);
});

test("tempo: een korte ronde samen met een ronde van 4 uur telt niet mee", () => {
  const geschiedenis = [
    item({ gedaneHuizen: 600, werktijd: seconden(7) }),
    item({ gedaneHuizen: 600, werktijd: 4 })
  ];
  // Alleen de ronde van 4 uur: 600 / 4
  assert.strictEqual(berekenTempo(geschiedenis), 150);
});

test("voegToe zet de nieuwe ronde vooraan en verandert de oude lijst niet", () => {
  const oud = [item({ id: 1, datum: 1 })];
  const nieuw = voegToe(oud, item({ id: 2, datum: 2 }));
  assert.deepStrictEqual(nieuw.map((r) => r.id), [2, 1]);
  assert.strictEqual(oud.length, 1);
});

test("de eerste eigen ronde laat alle voorbeeldrondes verdwijnen", () => {
  const eigen = maakGeschiedenisRonde(gestopteRonde(), voorbeeldStraten(), invoer);
  const nieuw = voegToe(voorbeeldGeschiedenis(), eigen);
  assert.deepStrictEqual(nieuw, [eigen]);
  assert.strictEqual(berekenTempo(nieuw), 85); // 340 huizen / 4 uur
});

test("verwijder geeft een nieuwe lijst zonder die ronde", () => {
  const oud = [item({ id: 1 }), item({ id: 2 }), item({ id: 3 })];
  const nieuw = verwijder(oud, 2);
  assert.deepStrictEqual(nieuw.map((r) => r.id), [1, 3]);
  assert.strictEqual(oud.length, 3);
});

test("de laatste ronde verwijderen geeft een lege lijst", () => {
  assert.deepStrictEqual(verwijder([item({ id: 1 })], 1), []);
});

test("nieuwsteEerst sorteert op datum en verandert de oude lijst niet", () => {
  const oud = [item({ id: 1, datum: 10 }), item({ id: 2, datum: 30 }), item({ id: 3, datum: 20 })];
  assert.deepStrictEqual(nieuwsteEerst(oud).map((r) => r.id), [2, 3, 1]);
  assert.deepStrictEqual(oud.map((r) => r.id), [1, 2, 3]);
});

test("toonDatum geeft de dag als dd/mm/jjjj", () => {
  assert.strictEqual(toonDatum(new Date(2026, 11, 18, 9, 0).getTime()), "18/12/2026");
  assert.strictEqual(toonDatum(new Date(2027, 0, 2, 23, 59).getTime()), "02/01/2027");
});

test("drie voorbeeldrondes, allemaal met voorbeeld: true", () => {
  const voorbeelden = voorbeeldGeschiedenis();
  assert.strictEqual(voorbeelden.length, 3);
  assert.ok(voorbeelden.every((r) => r.voorbeeld === true));
  assert.deepStrictEqual(
    nieuwsteEerst(voorbeelden).map((r) => toonDatum(r.datum)),
    ["22/12/2026", "20/12/2026", "18/12/2026"]
  );
});

test("de voorbeeldrondes geven de uitkomsten uit de specificatie", () => {
  const [derde, tweede, eerste] = nieuwsteEerst(voorbeeldGeschiedenis()).map(berekenUitkomst);

  assert.strictEqual(eerste.percentage, 100);
  assert.strictEqual(toonBedrag(eerste.nettoWinst), "€ 77,84");
  assert.strictEqual(toonBedrag(eerste.perUur), "€ 19,46");

  assert.strictEqual(tweede.percentage, 66);
  assert.strictEqual(toonBedrag(tweede.nettoWinst), "€ 58,38");
  assert.strictEqual(toonBedrag(tweede.perUur), "€ 19,46");

  assert.strictEqual(derde.percentage, 90);
  assert.strictEqual(derde.nettoWinst, null);
  assert.strictEqual(derde.perUur, null);

  assert.strictEqual(berekenTempo(voorbeeldGeschiedenis()), 128);
});

// --- Grafiek "Huizen per uur" ---

// Een ronde op dag nr. van januari 2027, om 9.00 uur
function rondeOpDag(dag, gegevens) {
  const start = new Date(2027, 0, dag, 9, 0).getTime();
  return item({ id: start, datum: start, ...gegevens });
}

test("toonKorteDatum geeft de dag als dd/mm", () => {
  assert.strictEqual(toonKorteDatum(new Date(2026, 11, 22, 9, 0).getTime()), "22/12");
  assert.strictEqual(toonKorteDatum(new Date(2027, 0, 2, 23, 59).getTime()), "02/01");
});

test("grafiek met de voorbeeldrondes: oudste links, hoogtes uit de specificatie", () => {
  const grafiek = maakGrafiek(voorbeeldGeschiedenis());
  assert.deepStrictEqual(
    grafiek.staven.map(({ datum, tempo, hoogte }) => ({ datum, tempo, hoogte })),
    [
      { datum: "18/12", tempo: 150, hoogte: 100 },
      { datum: "20/12", tempo: 133, hoogte: 88.7 },
      { datum: "22/12", tempo: 108, hoogte: 72 }
    ]
  );
  assert.deepStrictEqual(grafiek.gemiddelde, { tempo: 128, hoogte: 85.3 });
});

test("grafiek: elke staaf houdt het id van haar ronde", () => {
  const voorbeelden = voorbeeldGeschiedenis();
  const ids = maakGrafiek(voorbeelden).staven.map((staaf) => staaf.id);
  assert.deepStrictEqual(ids, [voorbeelden[2].id, voorbeelden[1].id, voorbeelden[0].id]);
});

test("geen rondes: geen grafiek", () => {
  assert.strictEqual(maakGrafiek([]), null);
});

test("geen enkele ronde met werktijd: geen grafiek", () => {
  const geschiedenis = [rondeOpDag(1, { werktijd: 0 }), rondeOpDag(2, { werktijd: 0 })];
  assert.strictEqual(maakGrafiek(geschiedenis), null);
});

test("een ronde zonder werktijd staat niet in de grafiek", () => {
  const geschiedenis = [
    rondeOpDag(3, { gedaneHuizen: 300, werktijd: 3 }),
    rondeOpDag(2, { gedaneHuizen: 500, werktijd: 0 }),
    rondeOpDag(1, { gedaneHuizen: 200, werktijd: 2 })
  ];
  const grafiek = maakGrafiek(geschiedenis);
  assert.deepStrictEqual(grafiek.staven.map((staaf) => staaf.datum), ["01/01", "03/01"]);
  // De ronde zonder werktijd telt niet mee, haar 500 huizen ook niet: 500 / 5
  assert.strictEqual(grafiek.gemiddelde.tempo, 100);
});

test("een ronde korter dan 5 minuten staat niet in de grafiek", () => {
  const geschiedenis = [
    rondeOpDag(2, { gedaneHuizen: 600, werktijd: seconden(7) }),
    rondeOpDag(1, { gedaneHuizen: 600, werktijd: 4 })
  ];
  const grafiek = maakGrafiek(geschiedenis);
  assert.deepStrictEqual(grafiek.staven.map((staaf) => staaf.datum), ["01/01"]);
  assert.deepStrictEqual(grafiek.gemiddelde, { tempo: 150, hoogte: 100 });
});

test("tempo 0: een staaf met hoogte 0, wel het getal 0 en de datum", () => {
  const geschiedenis = [
    rondeOpDag(1, { gedaneHuizen: 0, werktijd: 2 }),
    rondeOpDag(2, { gedaneHuizen: 200, werktijd: 2 })
  ];
  const [nul, honderd] = maakGrafiek(geschiedenis).staven;
  assert.deepStrictEqual(
    { datum: nul.datum, tempo: nul.tempo, hoogte: nul.hoogte },
    { datum: "01/01", tempo: 0, hoogte: 0 }
  );
  assert.strictEqual(honderd.hoogte, 100);
});

test("alle tempo's 0: alles op 0, niet gedeeld door 0", () => {
  const geschiedenis = [
    rondeOpDag(1, { gedaneHuizen: 0, werktijd: 2 }),
    rondeOpDag(2, { gedaneHuizen: 0, werktijd: 3 })
  ];
  const grafiek = maakGrafiek(geschiedenis);
  assert.deepStrictEqual(grafiek.staven.map((staaf) => staaf.hoogte), [0, 0]);
  assert.deepStrictEqual(grafiek.gemiddelde, { tempo: 0, hoogte: 0 });
});

test("meer dan 8 rondes: de laatste 8, het gemiddelde van alle rondes", () => {
  // Dag 1 en 2 zijn snel (400 per uur), de 8 rondes erna doen 100 per uur
  const geschiedenis = [];
  for (let dag = 1; dag <= 10; dag++) {
    geschiedenis.push(rondeOpDag(dag, { gedaneHuizen: dag <= 2 ? 400 : 100, werktijd: 1 }));
  }
  const grafiek = maakGrafiek(geschiedenis);
  assert.deepStrictEqual(
    grafiek.staven.map((staaf) => staaf.datum),
    ["03/01", "04/01", "05/01", "06/01", "07/01", "08/01", "09/01", "10/01"]
  );
  // 1600 huizen in 10 uur: het gemiddelde ligt boven alle staven
  assert.deepStrictEqual(grafiek.gemiddelde, { tempo: 160, hoogte: 100 });
  assert.ok(grafiek.staven.every((staaf) => staaf.hoogte === 62.5));
});

test("grafiek: de volgorde komt uit de datum, niet uit de lijst", () => {
  const geschiedenis = [
    rondeOpDag(2, { gedaneHuizen: 200, werktijd: 1 }),
    rondeOpDag(3, { gedaneHuizen: 300, werktijd: 1 }),
    rondeOpDag(1, { gedaneHuizen: 100, werktijd: 1 })
  ];
  assert.deepStrictEqual(maakGrafiek(geschiedenis).staven.map((staaf) => staaf.tempo), [100, 200, 300]);
});

test("grafiek verandert de geschiedenis niet", () => {
  const geschiedenis = voorbeeldGeschiedenis();
  const kopie = structuredClone(geschiedenis);
  maakGrafiek(geschiedenis);
  assert.deepStrictEqual(geschiedenis, kopie);
});
