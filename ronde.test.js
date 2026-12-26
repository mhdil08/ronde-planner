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
  FOUT_GEEN_STRATEN
} from "./ronde.js";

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
  assert.deepStrictEqual(resultaat.ronde, { start: tijd("09:00"), pauzes: [], finish: null });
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
