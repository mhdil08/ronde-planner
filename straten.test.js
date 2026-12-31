import test from "node:test";
import assert from "node:assert";
import {
  voorbeeldStraten,
  controleerStraat,
  voegStraatToe,
  wijzigStraat,
  verwijderStraat,
  totaalHuizen,
  FOUT_NAAM,
  FOUT_GEMEENTE,
  FOUT_HUIZEN
} from "./straten.js";

const goedeStraat = { naam: "Beukenlaan", gemeente: "Voorbeeldgemeente", huizen: 45 };

// Totaal

test("de vier voorbeeldstraten hebben samen 600 huizen", () => {
  assert.strictEqual(totaalHuizen(voorbeeldStraten()), 600);
});

test("een lege lijst heeft 0 huizen", () => {
  assert.strictEqual(totaalHuizen([]), 0);
});

// Toevoegen

test("een geldige straat toevoegen maakt de lijst één langer", () => {
  const resultaat = voegStraatToe(voorbeeldStraten(), goedeStraat);
  assert.strictEqual(resultaat.fout, null);
  assert.strictEqual(resultaat.straten.length, 5);
  assert.strictEqual(totaalHuizen(resultaat.straten), 645);
});

test("een nieuwe straat krijgt een nieuw id", () => {
  const resultaat = voegStraatToe(voorbeeldStraten(), goedeStraat);
  assert.strictEqual(resultaat.straten[4].id, 5);
});

test("toevoegen aan een lege lijst geeft id 1", () => {
  const resultaat = voegStraatToe([], goedeStraat);
  assert.strictEqual(resultaat.straten[0].id, 1);
});

test("spaties rond naam en gemeente vallen weg", () => {
  const resultaat = voegStraatToe([], { naam: "  Beukenlaan ", gemeente: " Voorbeeldgemeente  ", huizen: 45 });
  assert.strictEqual(resultaat.straten[0].naam, "Beukenlaan");
  assert.strictEqual(resultaat.straten[0].gemeente, "Voorbeeldgemeente");
});

test("toevoegen verandert de oude lijst niet", () => {
  const oud = voorbeeldStraten();
  voegStraatToe(oud, goedeStraat);
  assert.strictEqual(oud.length, 4);
});

test("dezelfde straat twee keer in dezelfde gemeente mag", () => {
  const resultaat = voegStraatToe(voorbeeldStraten(), {
    naam: "Kerkstraat", gemeente: "Voorbeeldgemeente", huizen: 120
  });
  assert.strictEqual(resultaat.fout, null);
  assert.strictEqual(resultaat.straten.length, 5);
});

test("bij een fout blijft de lijst ongewijzigd", () => {
  const oud = voorbeeldStraten();
  const resultaat = voegStraatToe(oud, { ...goedeStraat, naam: "" });
  assert.strictEqual(resultaat.fout, FOUT_NAAM);
  assert.strictEqual(resultaat.straten, oud);
});

// Foutmeldingen

test("een lege naam geeft een melding", () => {
  assert.strictEqual(controleerStraat("", "Voorbeeldgemeente", 120), FOUT_NAAM);
});

test("een naam met alleen spaties geeft een melding", () => {
  assert.strictEqual(controleerStraat("   ", "Voorbeeldgemeente", 120), FOUT_NAAM);
});

test("een lege gemeente geeft een melding", () => {
  assert.strictEqual(controleerStraat("Kerkstraat", "", 120), FOUT_GEMEENTE);
});

test("een gemeente met alleen spaties geeft een melding", () => {
  assert.strictEqual(controleerStraat("Kerkstraat", "  ", 120), FOUT_GEMEENTE);
});

test("0 huizen geeft een melding", () => {
  assert.strictEqual(controleerStraat("Kerkstraat", "Voorbeeldgemeente", 0), FOUT_HUIZEN);
});

test("-3 huizen geeft een melding", () => {
  assert.strictEqual(controleerStraat("Kerkstraat", "Voorbeeldgemeente", -3), FOUT_HUIZEN);
});

test("12,5 huizen geeft een melding", () => {
  assert.strictEqual(controleerStraat("Kerkstraat", "Voorbeeldgemeente", 12.5), FOUT_HUIZEN);
});

test("een leeg veld voor huizen geeft een melding", () => {
  assert.strictEqual(controleerStraat("Kerkstraat", "Voorbeeldgemeente", NaN), FOUT_HUIZEN);
});

test("1 huis is genoeg", () => {
  assert.strictEqual(controleerStraat("Kerkstraat", "Voorbeeldgemeente", 1), null);
});

test("de meldingen hebben de tekst uit de specificatie", () => {
  assert.strictEqual(FOUT_NAAM, "Vul de naam van de straat in");
  assert.strictEqual(FOUT_GEMEENTE, "Vul de gemeente in");
  assert.strictEqual(FOUT_HUIZEN, "Vul een geheel aantal huizen van 1 of meer in");
});

// Grenzen: hoogstens 10000 huizen, en 100 tekens voor de naam en de gemeente

test("10000 huizen mag", () => {
  assert.strictEqual(controleerStraat("Kerkstraat", "Voorbeeldgemeente", 10000), null);
});

test("10001 huizen geeft een melding", () => {
  assert.strictEqual(
    controleerStraat("Kerkstraat", "Voorbeeldgemeente", 10001),
    "Een straat heeft hoogstens 10000 huizen"
  );
});

test("1e308 huizen geeft een melding", () => {
  assert.strictEqual(
    controleerStraat("Kerkstraat", "Voorbeeldgemeente", 1e308),
    "Een straat heeft hoogstens 10000 huizen"
  );
});

test("een naam van 100 tekens mag", () => {
  assert.strictEqual(controleerStraat("a".repeat(100), "Voorbeeldgemeente", 120), null);
});

test("een naam van 101 tekens geeft een melding", () => {
  assert.strictEqual(
    controleerStraat("a".repeat(101), "Voorbeeldgemeente", 120),
    "De naam van de straat heeft hoogstens 100 tekens"
  );
});

test("een gemeente van 100 tekens mag", () => {
  assert.strictEqual(controleerStraat("Kerkstraat", "a".repeat(100), 120), null);
});

test("een gemeente van 101 tekens geeft een melding", () => {
  assert.strictEqual(
    controleerStraat("Kerkstraat", "a".repeat(101), 120),
    "De gemeente heeft hoogstens 100 tekens"
  );
});

test("spaties rond een naam en gemeente van 100 tekens tellen niet mee", () => {
  const tekst = `  ${"a".repeat(100)}  `;
  assert.strictEqual(controleerStraat(tekst, tekst, 120), null);
});

// Wijzigen

test("een straat wijzigen past alleen die straat aan", () => {
  const resultaat = wijzigStraat(voorbeeldStraten(), 2, {
    naam: "Molenweg", gemeente: "Voorbeeldgemeente", huizen: 150
  });
  assert.strictEqual(resultaat.fout, null);
  assert.strictEqual(resultaat.straten[1].huizen, 150);
  assert.strictEqual(resultaat.straten[1].id, 2);
  assert.strictEqual(totaalHuizen(resultaat.straten), 550);
});

test("wijzigen met een fout geeft een melding en laat de lijst ongewijzigd", () => {
  const oud = voorbeeldStraten();
  const resultaat = wijzigStraat(oud, 2, { naam: "Molenweg", gemeente: "Voorbeeldgemeente", huizen: 0 });
  assert.strictEqual(resultaat.fout, FOUT_HUIZEN);
  assert.strictEqual(resultaat.straten, oud);
});

test("wijzigen met een id dat niet bestaat laat de straten ongewijzigd", () => {
  const resultaat = wijzigStraat(voorbeeldStraten(), 99, goedeStraat);
  assert.deepStrictEqual(resultaat.straten, voorbeeldStraten());
});

// Verwijderen

test("een straat verwijderen maakt de lijst één korter", () => {
  const resultaat = verwijderStraat(voorbeeldStraten(), 4);
  assert.strictEqual(resultaat.straten.length, 3);
  assert.strictEqual(totaalHuizen(resultaat.straten), 540);
});

test("verwijderen met een id dat niet bestaat laat de straten ongewijzigd", () => {
  const resultaat = verwijderStraat(voorbeeldStraten(), 99);
  assert.deepStrictEqual(resultaat.straten, voorbeeldStraten());
});

test("alle straten verwijderen geeft een lege lijst", () => {
  let straten = voorbeeldStraten();
  for (const id of [1, 2, 3, 4]) {
    straten = verwijderStraat(straten, id).straten;
  }
  assert.deepStrictEqual(straten, []);
  assert.strictEqual(totaalHuizen(straten), 0);
});
