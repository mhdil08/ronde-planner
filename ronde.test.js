import test from "node:test";
import assert from "node:assert";
import {
  startRonde,
  pauzeerRonde,
  hervatRonde,
  stopRonde,
  isGepauzeerd,
  werktijdTotNu,
  toonTijd,
  isKlaar,
  vinkAan,
  vinkUit,
  gedaneHuizen,
  gemisteStraten,
  FOUT_GEEN_STRATEN
} from "./ronde.js";
import { voorbeeldStraten, totaalHuizen } from "./straten.js";
import { berekenPercentage } from "./berekeningen.js";

// Een tijdstip op een vaste dag, bv. tijd("09:00")
function tijd(uur) {
  return new Date(`2027-01-02T${uur}`).getTime();
}

const straten = [{ id: 1, naam: "Kerkstraat", gemeente: "Voorbeeldgemeente", huizen: 120 }];

// Een ronde die om 9.00 gestart is
function rondeVanNegenUur() {
  return startRonde(straten, tijd("09:00")).ronde;
}

test("starten met straten geeft een lopende ronde", () => {
  const resultaat = startRonde(straten, tijd("09:00"));
  assert.strictEqual(resultaat.fout, null);
  assert.deepStrictEqual(resultaat.ronde, {
    start: tijd("09:00"),
    pauzes: [],
    finish: null,
    klaar: []
  });
});

test("starten zonder straten kan niet", () => {
  const resultaat = startRonde([], tijd("09:00"));
  assert.strictEqual(resultaat.ronde, null);
  assert.strictEqual(resultaat.fout, FOUT_GEEN_STRATEN);
  assert.strictEqual(FOUT_GEEN_STRATEN, "Voeg eerst een straat toe");
});

test("van 9.00 tot 10.30 zonder pauze is 01:30:00", () => {
  const ronde = rondeVanNegenUur();
  assert.strictEqual(toonTijd(werktijdTotNu(ronde, tijd("10:30"))), "01:30:00");
});

test("met een pauze van 10.00 tot 10.30 is 9.00 tot 11.00 01:30:00", () => {
  let ronde = rondeVanNegenUur();
  ronde = pauzeerRonde(ronde, tijd("10:00"));
  ronde = hervatRonde(ronde, tijd("10:30"));
  assert.strictEqual(toonTijd(werktijdTotNu(ronde, tijd("11:00"))), "01:30:00");
});

test("tijdens een pauze staat de werktijd stil", () => {
  const ronde = pauzeerRonde(rondeVanNegenUur(), tijd("10:00"));
  assert.strictEqual(isGepauzeerd(ronde), true);
  assert.strictEqual(toonTijd(werktijdTotNu(ronde, tijd("10:00"))), "01:00:00");
  assert.strictEqual(toonTijd(werktijdTotNu(ronde, tijd("10:45"))), "01:00:00");
});

test("na verder loopt de werktijd weer", () => {
  let ronde = pauzeerRonde(rondeVanNegenUur(), tijd("10:00"));
  ronde = hervatRonde(ronde, tijd("10:30"));
  assert.strictEqual(isGepauzeerd(ronde), false);
  assert.strictEqual(toonTijd(werktijdTotNu(ronde, tijd("10:45"))), "01:15:00");
});

test("van 9.00 tot 14.00 met 1 uur pauze is 4 uur werk", () => {
  let ronde = rondeVanNegenUur();
  ronde = pauzeerRonde(ronde, tijd("12:00"));
  ronde = hervatRonde(ronde, tijd("13:00"));
  ronde = stopRonde(ronde, tijd("14:00"));
  assert.strictEqual(werktijdTotNu(ronde, tijd("14:00")), 4);
});

test("meerdere pauzes tellen allemaal mee", () => {
  let ronde = rondeVanNegenUur();
  ronde = pauzeerRonde(ronde, tijd("10:00"));
  ronde = hervatRonde(ronde, tijd("10:15"));
  ronde = pauzeerRonde(ronde, tijd("12:00"));
  ronde = hervatRonde(ronde, tijd("12:45"));
  ronde = stopRonde(ronde, tijd("14:00"));
  assert.strictEqual(werktijdTotNu(ronde, tijd("14:00")), 4);
});

test("finish tijdens een pauze: die pauze telt niet als werktijd", () => {
  let ronde = pauzeerRonde(rondeVanNegenUur(), tijd("13:00"));
  ronde = stopRonde(ronde, tijd("14:00"));
  assert.strictEqual(isGepauzeerd(ronde), false);
  assert.strictEqual(ronde.finish, tijd("14:00"));
  assert.strictEqual(werktijdTotNu(ronde, tijd("14:00")), 4);
});

test("na de finish verandert de werktijd niet meer", () => {
  const ronde = stopRonde(rondeVanNegenUur(), tijd("14:00"));
  assert.strictEqual(werktijdTotNu(ronde, tijd("18:00")), 5);
});

test("twee keer pauzeren verandert niets", () => {
  const ronde = pauzeerRonde(rondeVanNegenUur(), tijd("10:00"));
  assert.strictEqual(pauzeerRonde(ronde, tijd("10:05")), ronde);
});

test("verder zonder pauze verandert niets", () => {
  const ronde = rondeVanNegenUur();
  assert.strictEqual(hervatRonde(ronde, tijd("10:00")), ronde);
});

test("na de finish kan je niet meer pauzeren of stoppen", () => {
  const ronde = stopRonde(rondeVanNegenUur(), tijd("14:00"));
  assert.strictEqual(pauzeerRonde(ronde, tijd("15:00")), ronde);
  assert.strictEqual(stopRonde(ronde, tijd("15:00")), ronde);
});

test("klok teruggezet: nu voor de start geeft 00:00:00", () => {
  const ronde = rondeVanNegenUur();
  assert.strictEqual(werktijdTotNu(ronde, tijd("08:55")), 0);
  assert.strictEqual(toonTijd(werktijdTotNu(ronde, tijd("08:55"))), "00:00:00");
});

test("0 uur is 00:00:00", () => {
  assert.strictEqual(toonTijd(0), "00:00:00");
});

test("4 uur is 04:00:00", () => {
  assert.strictEqual(toonTijd(4), "04:00:00");
});

test("115 seconden is 00:01:55, niet een seconde te laag", () => {
  assert.strictEqual(toonTijd(115 / 3600), "00:01:55");
});

test("na herladen loopt de ronde verder", () => {
  const ronde = pauzeerRonde(rondeVanNegenUur(), tijd("10:00"));
  const herladen = JSON.parse(JSON.stringify(ronde));
  assert.strictEqual(isGepauzeerd(herladen), true);
  const verder = hervatRonde(herladen, tijd("10:30"));
  assert.strictEqual(toonTijd(werktijdTotNu(verder, tijd("11:00"))), "01:30:00");
});


// Straten aanvinken, met de vier voorbeeldstraten:
// 1 Kerkstraat 120, 2 Molenweg 200, 3 Lindelaan 220, 4 Parkstraat 60 huizen
const vier = voorbeeldStraten();

// Een gestarte ronde met deze straten al aangevinkt
function rondeMetKlaar(...ids) {
  return ids.reduce((ronde, id) => vinkAan(ronde, id), rondeVanNegenUur());
}

// Het percentage zoals het scherm het berekent
function percentage(ronde) {
  return berekenPercentage(gedaneHuizen(ronde, vier), totaalHuizen(vier));
}

// De namen van de gemiste straten
function gemisteNamen(ronde) {
  return gemisteStraten(ronde, vier).map((straat) => straat.naam);
}

test("aanvinken zet een straat op klaar", () => {
  const ronde = rondeMetKlaar(2);
  assert.strictEqual(isKlaar(ronde, 2), true);
  assert.strictEqual(isKlaar(ronde, 1), false);
});

test("uitvinken haalt een straat weer weg", () => {
  const ronde = vinkUit(rondeMetKlaar(1, 2), 1);
  assert.strictEqual(isKlaar(ronde, 1), false);
  assert.strictEqual(isKlaar(ronde, 2), true);
});

test("twee keer aanvinken telt maar één keer", () => {
  const ronde = rondeMetKlaar(1, 1);
  assert.deepStrictEqual(ronde.klaar, [1]);
  assert.strictEqual(gedaneHuizen(ronde, vier), 120);
});

test("een straat uitvinken die niet klaar is, verandert niets", () => {
  const ronde = rondeMetKlaar(1);
  assert.strictEqual(vinkUit(ronde, 3), ronde);
});

test("aanvinken verandert de oude ronde niet", () => {
  const ronde = rondeVanNegenUur();
  vinkAan(ronde, 1);
  assert.deepStrictEqual(ronde.klaar, []);
});

test("niets klaar: 0 huizen, 0 % en vier gemiste straten", () => {
  const ronde = rondeVanNegenUur();
  assert.strictEqual(gedaneHuizen(ronde, vier), 0);
  assert.strictEqual(percentage(ronde), 0);
  assert.deepStrictEqual(gemisteNamen(ronde), ["Kerkstraat", "Molenweg", "Lindelaan", "Parkstraat"]);
});

test("Kerkstraat en Molenweg klaar: 320 huizen is 53 %", () => {
  const ronde = rondeMetKlaar(1, 2);
  assert.strictEqual(gedaneHuizen(ronde, vier), 320);
  assert.strictEqual(percentage(ronde), 53);
  assert.deepStrictEqual(gemisteNamen(ronde), ["Lindelaan", "Parkstraat"]);
});

test("alles behalve Molenweg klaar: 400 huizen is 66 %", () => {
  const ronde = rondeMetKlaar(1, 3, 4);
  assert.strictEqual(gedaneHuizen(ronde, vier), 400);
  assert.strictEqual(percentage(ronde), 66);
  assert.deepStrictEqual(gemisteNamen(ronde), ["Molenweg"]);
});

test("alle straten klaar: 100 % en geen gemiste straten", () => {
  const ronde = rondeMetKlaar(4, 3, 2, 1);
  assert.strictEqual(gedaneHuizen(ronde, vier), 600);
  assert.strictEqual(percentage(ronde), 100);
  assert.deepStrictEqual(gemisteStraten(ronde, vier), []);
});

test("aanvinken tijdens een pauze mag", () => {
  const ronde = vinkAan(pauzeerRonde(rondeVanNegenUur(), tijd("10:00")), 1);
  assert.strictEqual(isGepauzeerd(ronde), true);
  assert.strictEqual(isKlaar(ronde, 1), true);
  assert.strictEqual(vinkUit(ronde, 1).klaar.length, 0);
});

test("na de finish verandert een vinkje niets", () => {
  const ronde = stopRonde(rondeMetKlaar(1), tijd("14:00"));
  assert.strictEqual(vinkAan(ronde, 2), ronde);
  assert.strictEqual(vinkUit(ronde, 1), ronde);
});

test("een oude ronde zonder lijst klaar geeft geen fout", () => {
  const oud = { start: tijd("09:00"), pauzes: [], finish: null };
  assert.strictEqual(isKlaar(oud, 1), false);
  assert.strictEqual(gedaneHuizen(oud, vier), 0);
  assert.strictEqual(percentage(oud), 0);
  assert.strictEqual(gemisteStraten(oud, vier).length, 4);
  assert.deepStrictEqual(vinkAan(oud, 1).klaar, [1]);
  assert.strictEqual(vinkUit(oud, 1), oud);
});

test("na herladen staan de vinkjes er nog", () => {
  const herladen = JSON.parse(JSON.stringify(rondeMetKlaar(1, 2)));
  assert.strictEqual(isKlaar(herladen, 1), true);
  assert.strictEqual(gedaneHuizen(herladen, vier), 320);
});

test("een nieuwe ronde begint zonder vinkjes", () => {
  const ronde = startRonde(vier, tijd("15:00")).ronde;
  assert.deepStrictEqual(ronde.klaar, []);
  assert.strictEqual(gemisteStraten(ronde, vier).length, 4);
});
