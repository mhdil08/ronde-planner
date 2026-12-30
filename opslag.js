// Straten, de lopende ronde, de invoer van Resultaat, de geschiedenis en
// de invoer van de planning bewaren en ophalen in de browser met localStorage.
// Elke functie krijgt de opslag als laatste parameter, standaard
// localStorage. Zo werken de tests met een namaakopslag, zoals zoeken.js
// met een namaak-fetch.
// Lukt lezen of bewaren niet (geblokkeerd of vol), dan geeft niets een
// fout: de app werkt verder in het geheugen en krijgt een seintje via
// bijOpslagFout.
import { voorbeeldStraten, controleerStraat } from "./straten.js";
import { voorbeeldGeschiedenis } from "./geschiedenis.js";
import { standaardPlanning, controleerDag, DATUM_VORM } from "./planning.js";

const SLEUTEL = "rondePlanner.straten";
const SLEUTEL_RONDE = "rondePlanner.ronde";
const SLEUTEL_INVOER = "rondePlanner.invoer";
const SLEUTEL_GESCHIEDENIS = "rondePlanner.geschiedenis";
const SLEUTEL_PLANNING = "rondePlanner.planning";

// De vier velden van Resultaat
const INVOER_VELDEN = ["kilometers", "verbruik", "prijsPerLiter", "verdiendBedrag"];

// De vier bedragen van een ronde in de geschiedenis
const BEDRAGEN = ["kilometers", "verbruik", "prijsPerLiter", "loon"];

// --- Lezen en bewaren zonder fout ---

// Wordt opgeroepen telkens als lezen of bewaren niet lukt
let meldFout = () => {};

// app.js geeft hier de functie die de melding toont
export function bijOpslagFout(functie) {
  meldFout = functie;
}

// localStorage van de browser. Blokkeert de browser de opslag, dan geeft
// al het opvragen een fout: dan null, en lezen en bewaren lukken niet.
function browserOpslag() {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

// Geeft de bewaarde waarde, of null als er niets (geldigs) bewaard is.
// Lukt het lezen niet, dan ook null: zoals bij het eerste gebruik.
function lees(opslag, sleutel) {
  let tekst = null;
  try {
    tekst = opslag.getItem(sleutel);
  } catch {
    meldFout();
  }
  try {
    return JSON.parse(tekst);
  } catch {
    return null;
  }
}

function bewaar(opslag, sleutel, waarde) {
  try {
    opslag.setItem(sleutel, JSON.stringify(waarde));
  } catch {
    meldFout();
  }
}

function wis(opslag, sleutel) {
  try {
    opslag.removeItem(sleutel);
  } catch {
    meldFout();
  }
}

// --- Twee tabbladen ---

// Hoort deze sleutel bij de app? null betekent: een ander tabblad wiste
// alles in één keer (localStorage.clear()).
export function isSleutelVanApp(sleutel) {
  return sleutel === null || sleutel.startsWith("rondePlanner.");
}

// Bewaart een ander tabblad iets, dan stuurt de browser een
// storage-gebeurtenis naar dit tabblad. Het tabblad dat bewaart, krijgt
// er zelf geen.
export function bijWijzigingInAnderTabblad(functie) {
  window.addEventListener("storage", (gebeurtenis) => {
    if (isSleutelVanApp(gebeurtenis.key)) {
      functie();
    }
  });
}

// --- Straten ---

export function bewaarStraten(straten, opslag = browserOpslag()) {
  bewaar(opslag, SLEUTEL, straten);
}

// Bij het eerste gebruik is er nog niets bewaard: dan de voorbeeldstraten,
// net zoals bij een tekst die geen lijst is. Een kapotte straat valt weg.
// Een lege lijst die de gebruiker zelf maakte, blijft leeg.
export function haalStratenOp(opslag = browserOpslag()) {
  const straten = lees(opslag, SLEUTEL);
  return Array.isArray(straten) ? straten.filter(isGeldigeStraat) : voorbeeldStraten();
}

// Dezelfde regels als in het formulier, plus een id
function isGeldigeStraat(straat) {
  return (
    Number.isFinite(straat?.id) &&
    typeof straat.naam === "string" &&
    typeof straat.gemeente === "string" &&
    controleerStraat(straat.naam, straat.gemeente, straat.huizen) === null
  );
}

// --- De lopende ronde ---

export function bewaarRonde(ronde, opslag = browserOpslag()) {
  bewaar(opslag, SLEUTEL_RONDE, ronde);
}

// Geeft de bewaarde ronde, of null als er geen ronde is.
// Kapotte gegevens, ook een kapotte pauze, tellen als geen ronde.
export function haalRondeOp(opslag = browserOpslag()) {
  const ronde = lees(opslag, SLEUTEL_RONDE);
  if (
    ronde !== null &&
    Number.isFinite(ronde.start) &&
    Array.isArray(ronde.pauzes) &&
    ronde.pauzes.every(isGeldigePauze) &&
    (ronde.finish === null || Number.isFinite(ronde.finish))
  ) {
    return ronde;
  }
  return null;
}

// Een lopende pauze heeft nog geen einde
function isGeldigePauze(pauze) {
  return Number.isFinite(pauze?.begin) && (pauze.einde === null || Number.isFinite(pauze.einde));
}

export function verwijderRonde(opslag = browserOpslag()) {
  wis(opslag, SLEUTEL_RONDE);
}

// --- De vier velden van Resultaat ---

// Bewaart de tekst van de vier velden zoals hij is, zodat een leeg veld
// na herladen leeg blijft. Bv. { kilometers: "20", verbruik: "6", ... }
export function bewaarInvoer(invoer, opslag = browserOpslag()) {
  bewaar(opslag, SLEUTEL_INVOER, invoer);
}

// Geeft de tekst van de vier velden. Wat ontbreekt of kapot is, wordt "".
export function haalInvoerOp(opslag = browserOpslag()) {
  const bewaard = lees(opslag, SLEUTEL_INVOER);
  const invoer = {};
  for (const naam of INVOER_VELDEN) {
    const waarde = bewaard?.[naam];
    invoer[naam] = typeof waarde === "string" ? waarde : "";
  }
  return invoer;
}

// --- Geschiedenis ---

export function bewaarGeschiedenis(geschiedenis, opslag = browserOpslag()) {
  bewaar(opslag, SLEUTEL_GESCHIEDENIS, geschiedenis);
}

// Bij het eerste gebruik is er nog niets bewaard: dan de voorbeeldrondes,
// net zoals bij een tekst die geen lijst is. Een kapotte ronde valt weg.
// Heeft de gebruiker alle rondes verwijderd, dan blijft de lijst leeg.
export function haalGeschiedenisOp(opslag = browserOpslag()) {
  const geschiedenis = lees(opslag, SLEUTEL_GESCHIEDENIS);
  return Array.isArray(geschiedenis)
    ? geschiedenis.filter(isGeldigeRonde)
    : voorbeeldGeschiedenis();
}

// Zie geschiedenis.js voor de vorm. gemist mag ontbreken.
function isGeldigeRonde(item) {
  return (
    Number.isFinite(item?.id) &&
    Number.isFinite(item.datum) &&
    Number.isFinite(item.werktijd) &&
    item.werktijd >= 0 &&
    isAantal(item.gedaneHuizen) &&
    isAantal(item.totaalHuizen) &&
    BEDRAGEN.every((veld) => isBedragOfLeeg(item[veld]))
  );
}

// Een geheel getal van 0 of meer
function isAantal(waarde) {
  return Number.isInteger(waarde) && waarde >= 0;
}

// Een getal van 0 of meer, of null als het veld niet ingevuld was
function isBedragOfLeeg(waarde) {
  return waarde === null || (Number.isFinite(waarde) && waarde >= 0);
}

// --- Planning ---

// Bewaart alleen wat de gebruiker invult: { dagen, deadline, tempo }.
// tempo is de tekst van het veld, "" als de gebruiker niets zelf invult.
// De planning zelf wordt niet bewaard, de app berekent ze telkens opnieuw.
export function bewaarPlanning(invoer, opslag = browserOpslag()) {
  bewaar(opslag, SLEUTEL_PLANNING, invoer);
}

// Bij het eerste gebruik of bij kapotte gegevens: morgen en overmorgen,
// elk 3 uur, deadline overmorgen en geen eigen tempo.
export function haalPlanningOp(vandaag, opslag = browserOpslag()) {
  const bewaard = lees(opslag, SLEUTEL_PLANNING);
  if (
    bewaard !== null &&
    Array.isArray(bewaard.dagen) &&
    typeof bewaard.deadline === "string" &&
    typeof bewaard.tempo === "string"
  ) {
    // Een kapotte dag valt weg, de andere blijven. Een dag volgt dezelfde
    // regels als in het formulier. Bij een dubbele datum blijft de eerste.
    const dagen = [];
    for (const dag of bewaard.dagen) {
      if (dag !== null && Number.isFinite(dag.id) && controleerDag(dagen, dag, null) === null) {
        dagen.push(dag);
      }
    }
    // Een deadline met een foute vorm wordt leeg: dan "Kies een deadline"
    const deadline = DATUM_VORM.test(bewaard.deadline) ? bewaard.deadline : "";
    return { dagen, deadline, tempo: bewaard.tempo };
  }
  return { ...standaardPlanning(vandaag), tempo: "" };
}
