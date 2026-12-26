import test from "node:test";
import assert from "node:assert";
import { berekenPercentage, berekenBenzinekost } from "./berekeningen.js";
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