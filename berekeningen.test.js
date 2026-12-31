import test from "node:test";
import assert from "node:assert";
import {
  berekenPercentage,
  berekenBenzinekost,
  berekenNettoWinst,
  berekenWerktijd,
  berekenPerUur,
  toonBedrag,
  tekstPerUur
} from "./berekeningen.js";
test("300 van 600 huizen is 50 %", () => {
  assert.strictEqual(berekenPercentage(300, 600), 50);
});

test("0 van 600 huizen is 0 %", () => {
  assert.strictEqual(berekenPercentage(0, 600), 0);
});

test("600 van 600 huizen is 100 %", () => {
  assert.strictEqual(berekenPercentage(600, 600), 100);
});

test("599 van 600 huizen is 99 %, niet 100 %", () => {
  assert.strictEqual(berekenPercentage(599, 600), 99);
});

test("0 van 0 huizen geeft geen percentage", () => {
  assert.strictEqual(berekenPercentage(0, 0), null);
});
test("174 van 600 huizen is 29 %", () => {
  assert.strictEqual(berekenPercentage(174, 600), 29);
});


test("20 km kost 2,16 euro benzine", () => {
  assert.strictEqual(berekenBenzinekost(20, 6, 1.8).toFixed(2), "2.16");
});

test("0 km kost 0 euro benzine", () => {
  assert.strictEqual(berekenBenzinekost(0, 6, 1.8), 0);
});

test("-5 km geeft geen benzinekost", () => {
  assert.strictEqual(berekenBenzinekost(-5, 6, 1.8), null);
});

test("een leeg veld geeft geen benzinekost", () => {
  assert.strictEqual(berekenBenzinekost(NaN, 6, 1.8), null);
});

test("80 euro min 2,16 euro benzine is 77,84 euro", () => {
  assert.strictEqual(berekenNettoWinst(80, 2.16).toFixed(2), "77.84");
});

test("2 euro min 2,16 euro benzine is 0,16 euro verlies", () => {
  assert.strictEqual(berekenNettoWinst(2, 2.16).toFixed(2), "-0.16");
});

test("zonder benzinekost is er geen netto winst", () => {
  assert.strictEqual(berekenNettoWinst(80, null), null);
});

test("van 9.00 tot 14.00 met 1 uur pauze is 4 uur werk", () => {
  const start = new Date("2027-01-02T09:00").getTime();
  const finish = new Date("2027-01-02T14:00").getTime();
  const pauze = 3600000;
  assert.strictEqual(berekenWerktijd(start, finish, pauze), 4);
});

test("77,84 euro in 4 uur is 19,46 euro per uur", () => {
  assert.strictEqual(berekenPerUur(77.84, 4).toFixed(2), "19.46");
});

test("0 uur werktijd geeft geen bedrag per uur", () => {
  assert.strictEqual(berekenPerUur(77.84, 0), null);
});

test("77,84 euro winst wordt € 77,84", () => {
  assert.strictEqual(toonBedrag(berekenNettoWinst(80, 2.16)), "€ 77,84");
});

test("0,16 euro verlies wordt € -0,16", () => {
  assert.strictEqual(toonBedrag(berekenNettoWinst(2, 2.16)), "€ -0,16");
});

test("benzinekost van 20 km wordt € 2,16", () => {
  assert.strictEqual(toonBedrag(berekenBenzinekost(20, 6, 1.8)), "€ 2,16");
});

test("19,46 euro per uur wordt € 19,46", () => {
  assert.strictEqual(toonBedrag(berekenPerUur(77.84, 4)), "€ 19,46");
});

test("0 euro wordt € 0,00", () => {
  assert.strictEqual(toonBedrag(0), "€ 0,00");
});

test("een heel klein verlies wordt € 0,00, niet € -0,00", () => {
  assert.strictEqual(toonBedrag(-0.001), "€ 0,00");
});

test("een rond bedrag krijgt twee nullen: € 80,00", () => {
  assert.strictEqual(toonBedrag(80), "€ 80,00");
});

test("per uur: 77,84 euro in 4 uur toont € 19,46", () => {
  assert.strictEqual(tekstPerUur(77.84, 4), "€ 19,46");
});

test("per uur: 0,16 euro verlies in 4 uur toont € -0,04", () => {
  assert.strictEqual(tekstPerUur(berekenNettoWinst(2, 2.16), 4), "€ -0,04");
});

test("per uur: zonder netto winst toont –", () => {
  assert.strictEqual(tekstPerUur(null, 4), "–");
});

test("per uur: werktijd 0 toont de melding", () => {
  assert.strictEqual(tekstPerUur(77.84, 0), "Nog geen werktijd gemeten");
});

test("per uur: werktijd 0 toont de melding, ook zonder netto winst", () => {
  assert.strictEqual(tekstPerUur(null, 0), "Nog geen werktijd gemeten");
});

test("per uur: 9 seconden werktijd is te kort", () => {
  assert.strictEqual(tekstPerUur(77.84, 9 / 3600), "Te kort: minstens 5 minuten");
});

test("per uur: 4 min 59 s werktijd is te kort", () => {
  assert.strictEqual(tekstPerUur(77.84, 299 / 3600), "Te kort: minstens 5 minuten");
});

test("per uur: precies 5 minuten werktijd telt wel mee", () => {
  // 77,84 euro in 5 minuten: 77,84 * 12 = 934,08 euro per uur
  assert.strictEqual(tekstPerUur(77.84, 5 / 60), "€ 934,08");
});

test("per uur: 9 seconden werktijd is te kort, ook zonder netto winst", () => {
  assert.strictEqual(tekstPerUur(null, 9 / 3600), "Te kort: minstens 5 minuten");
});
