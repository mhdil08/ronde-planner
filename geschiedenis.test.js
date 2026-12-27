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
  voorbeeldGeschiedenis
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
