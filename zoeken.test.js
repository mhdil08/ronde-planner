// Tests zonder internet: een namaak-fetch speelt de dienst.
// Alleen verzonnen namen, geen echte adressen.
import test from "node:test";
import assert from "node:assert";
import {
  leesSuggestie,
  zoekStraten,
  haalAantalAdressen,
  maakZoeker,
  BRON
} from "./zoeken.js";

// Een antwoord zoals fetch het geeft
function antwoordMet(gegevens, ok = true) {
  return { ok, json: async () => gegevens };
}

// Een namaak-fetch die altijd hetzelfde antwoord geeft en onthoudt welke
// URL's gevraagd werden
function namaakFetch(antwoord) {
  const haal = async (url) => {
    haal.gevraagd.push(url);
    return antwoord;
  };
  haal.gevraagd = [];
  return haal;
}

// Een namaak-fetch zonder internet
async function geenInternet() {
  throw new TypeError("Failed to fetch");
}

// Een antwoord dat geen geldige JSON is
const kapotAntwoord = {
  ok: true,
  json: async () => {
    throw new SyntaxError("Unexpected token");
  }
};

// Wacht tot alle lopende beloftes (fetch, json) klaar zijn
function wachtOpBeloftes() {
  return new Promise((klaar) => setImmediate(klaar));
}

const VOORBEELD = "Voorbeeldstraat, Voorbeeldgemeente";


// leesSuggestie: alleen straat en gemeente

test("een straat met gemeente wordt een suggestie", () => {
  assert.deepStrictEqual(leesSuggestie(VOORBEELD), {
    straat: "Voorbeeldstraat",
    gemeente: "Voorbeeldgemeente"
  });
});

test("spaties rond straat en gemeente vallen weg", () => {
  assert.deepStrictEqual(leesSuggestie("  Teststraat ,  Testgemeente "), {
    straat: "Teststraat",
    gemeente: "Testgemeente"
  });
});

test("alleen een gemeente is geen suggestie", () => {
  assert.strictEqual(leesSuggestie("Voorbeeldgemeente"), null);
});

test("een adres met huisnummer en postcode is geen suggestie", () => {
  assert.strictEqual(leesSuggestie("Teststraat 1, 9999 Testgemeente"), null);
});

test("een leeg deel is geen suggestie", () => {
  assert.strictEqual(leesSuggestie(", Voorbeeldgemeente"), null);
  assert.strictEqual(leesSuggestie("Voorbeeldstraat, "), null);
});

test("twee komma's is geen suggestie", () => {
  assert.strictEqual(leesSuggestie("Teststraat, Testgemeente, Testland"), null);
});

test("iets anders dan tekst is geen suggestie", () => {
  assert.strictEqual(leesSuggestie(42), null);
  assert.strictEqual(leesSuggestie(null), null);
});

test("de bron is Digitaal Vlaanderen", () => {
  assert.strictEqual(BRON, "Bron: Digitaal Vlaanderen");
});


// zoekStraten

test("zoeken geeft alleen suggesties met straat en gemeente", async () => {
  const haal = namaakFetch(antwoordMet({
    SuggestionResult: [VOORBEELD, "Voorbeeldgemeente", "Teststraat 1, 9999 Testgemeente"]
  }));
  const straten = await zoekStraten("Voorb", haal);
  assert.deepStrictEqual(straten, [{ straat: "Voorbeeldstraat", gemeente: "Voorbeeldgemeente" }]);
});

test("minder dan 3 letters zoekt niet", async () => {
  const haal = namaakFetch(antwoordMet({ SuggestionResult: [VOORBEELD] }));
  assert.deepStrictEqual(await zoekStraten("Vo", haal), []);
  assert.deepStrictEqual(await zoekStraten("  Vo  ", haal), []);
  assert.strictEqual(haal.gevraagd.length, 0);
});

test("de zoektekst gaat goed gecodeerd mee, met 5 suggesties", async () => {
  const haal = namaakFetch(antwoordMet({ SuggestionResult: [] }));
  await zoekStraten("  Straat van Één & Twee ", haal);
  const url = new URL(haal.gevraagd[0]);
  assert.strictEqual(url.origin + url.pathname, "https://geo.api.vlaanderen.be/geolocation/v4/Suggestion");
  assert.strictEqual(url.searchParams.get("q"), "Straat van Één & Twee");
  assert.strictEqual(url.searchParams.get("c"), "5");
});

test("zoeken zonder internet geeft een lege lijst", async () => {
  assert.deepStrictEqual(await zoekStraten("Voorb", geenInternet), []);
});

test("zoeken met een foutcode geeft een lege lijst", async () => {
  const haal = namaakFetch(antwoordMet({ SuggestionResult: [VOORBEELD] }, false));
  assert.deepStrictEqual(await zoekStraten("Voorb", haal), []);
});

test("zoeken met kapotte JSON geeft een lege lijst", async () => {
  assert.deepStrictEqual(await zoekStraten("Voorb", namaakFetch(kapotAntwoord)), []);
});

test("zoeken met een raar antwoord geeft een lege lijst", async () => {
  assert.deepStrictEqual(await zoekStraten("Voorb", namaakFetch(antwoordMet({}))), []);
  assert.deepStrictEqual(await zoekStraten("Voorb", namaakFetch(antwoordMet(null))), []);
});


// haalAantalAdressen

test("het aantal adressen komt uit het antwoord", async () => {
  const haal = namaakFetch(antwoordMet({ aantal: 117 }));
  assert.strictEqual(await haalAantalAdressen("Voorbeeldstraat", "Voorbeeldgemeente", haal), 117);
});

test("straat en gemeente gaan goed gecodeerd mee", async () => {
  const haal = namaakFetch(antwoordMet({ aantal: 1 }));
  await haalAantalAdressen("Straat van Één & Twee", "Voorbeeldgemeente", haal);
  const url = new URL(haal.gevraagd[0]);
  assert.strictEqual(
    url.origin + url.pathname,
    "https://api.basisregisters.vlaanderen.be/v2/adressen/totaal-aantal"
  );
  assert.strictEqual(url.searchParams.get("straatnaam"), "Straat van Één & Twee");
  assert.strictEqual(url.searchParams.get("gemeentenaam"), "Voorbeeldgemeente");
});

test("0 adressen geeft geen aantal", async () => {
  const haal = namaakFetch(antwoordMet({ aantal: 0 }));
  assert.strictEqual(await haalAantalAdressen("Voorbeeldstraat", "Voorbeeldgemeente", haal), null);
});

test("geen internet geeft geen aantal", async () => {
  assert.strictEqual(await haalAantalAdressen("Voorbeeldstraat", "Voorbeeldgemeente", geenInternet), null);
});

test("een foutcode geeft geen aantal", async () => {
  const haal = namaakFetch(antwoordMet({ aantal: 117 }, false));
  assert.strictEqual(await haalAantalAdressen("Voorbeeldstraat", "Voorbeeldgemeente", haal), null);
});

test("kapotte JSON geeft geen aantal", async () => {
  assert.strictEqual(
    await haalAantalAdressen("Voorbeeldstraat", "Voorbeeldgemeente", namaakFetch(kapotAntwoord)),
    null
  );
});

test("een aantal dat geen geheel getal is, geeft geen aantal", async () => {
  for (const aantal of ["117", 12.5, -3, null]) {
    const haal = namaakFetch(antwoordMet({ aantal }));
    assert.strictEqual(await haalAantalAdressen("Voorbeeldstraat", "Voorbeeldgemeente", haal), null);
  }
});


// maakZoeker: wachten en de volgorde van de antwoorden

// Een zoeker die bijhoudt wat hij toonde
function maakTestZoeker(haal) {
  const getoond = [];
  const zoeker = maakZoeker({ toon: (suggesties) => getoond.push(suggesties), haal });
  return { ...zoeker, getoond };
}

test("de zoeker zoekt pas 300 ms na de laatste toets", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const haal = namaakFetch(antwoordMet({ SuggestionResult: [VOORBEELD] }));
  const zoeker = maakTestZoeker(haal);

  zoeker.zoek("Voo");
  t.mock.timers.tick(200);
  zoeker.zoek("Voor");
  t.mock.timers.tick(299);
  assert.strictEqual(haal.gevraagd.length, 0);

  t.mock.timers.tick(1);
  await wachtOpBeloftes();
  assert.strictEqual(haal.gevraagd.length, 1);
  assert.strictEqual(new URL(haal.gevraagd[0]).searchParams.get("q"), "Voor");
  assert.deepStrictEqual(zoeker.getoond, [[{ straat: "Voorbeeldstraat", gemeente: "Voorbeeldgemeente" }]]);
});

test("onder 3 letters toont de zoeker meteen een lege lijst", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const haal = namaakFetch(antwoordMet({ SuggestionResult: [VOORBEELD] }));
  const zoeker = maakTestZoeker(haal);

  zoeker.zoek("Vo");
  assert.deepStrictEqual(zoeker.getoond, [[]]);
  t.mock.timers.tick(300);
  assert.strictEqual(haal.gevraagd.length, 0);
});

test("een oud antwoord overschrijft een nieuwer antwoord niet", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  // Een namaak-fetch die pas antwoordt als de test het zegt
  const wachtend = [];
  const haal = (url) => new Promise((klaar) => wachtend.push({ url, klaar }));
  const zoeker = maakTestZoeker(haal);

  zoeker.zoek("Voorb");
  t.mock.timers.tick(300);
  zoeker.zoek("Voorbe");
  t.mock.timers.tick(300);
  assert.strictEqual(wachtend.length, 2);

  // Het nieuwe antwoord komt eerst, het oude daarna
  wachtend[1].klaar(antwoordMet({ SuggestionResult: [VOORBEELD] }));
  await wachtOpBeloftes();
  wachtend[0].klaar(antwoordMet({ SuggestionResult: ["Teststraat, Testgemeente"] }));
  await wachtOpBeloftes();

  assert.deepStrictEqual(zoeker.getoond, [[{ straat: "Voorbeeldstraat", gemeente: "Voorbeeldgemeente" }]]);
});

test("korter dan 3 letters typen negeert een antwoord dat nog onderweg is", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const wachtend = [];
  const haal = (url) => new Promise((klaar) => wachtend.push({ url, klaar }));
  const zoeker = maakTestZoeker(haal);

  zoeker.zoek("Voorb");
  t.mock.timers.tick(300);
  zoeker.zoek("Vo");
  wachtend[0].klaar(antwoordMet({ SuggestionResult: [VOORBEELD] }));
  await wachtOpBeloftes();

  assert.deepStrictEqual(zoeker.getoond, [[]]);
});

test("stop annuleert een zoekopdracht die nog moet beginnen", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const haal = namaakFetch(antwoordMet({ SuggestionResult: [VOORBEELD] }));
  const zoeker = maakTestZoeker(haal);

  zoeker.zoek("Voorb");
  zoeker.stop();
  t.mock.timers.tick(300);
  await wachtOpBeloftes();

  assert.strictEqual(haal.gevraagd.length, 0);
  assert.deepStrictEqual(zoeker.getoond, []);
});

test("stop negeert een antwoord dat nog onderweg is", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const wachtend = [];
  const haal = (url) => new Promise((klaar) => wachtend.push({ url, klaar }));
  const zoeker = maakTestZoeker(haal);

  zoeker.zoek("Voorb");
  t.mock.timers.tick(300);
  zoeker.stop();
  wachtend[0].klaar(antwoordMet({ SuggestionResult: [VOORBEELD] }));
  await wachtOpBeloftes();

  assert.deepStrictEqual(zoeker.getoond, []);
});
