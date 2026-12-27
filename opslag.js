// Straten, de lopende ronde, de invoer van Resultaat en de geschiedenis
// bewaren en ophalen in de browser met localStorage
import { voorbeeldStraten } from "./straten.js";
import { voorbeeldGeschiedenis } from "./geschiedenis.js";

const SLEUTEL = "rondePlanner.straten";
const SLEUTEL_RONDE = "rondePlanner.ronde";
const SLEUTEL_INVOER = "rondePlanner.invoer";
const SLEUTEL_GESCHIEDENIS = "rondePlanner.geschiedenis";

// De vier velden van Resultaat
const INVOER_VELDEN = ["kilometers", "verbruik", "prijsPerLiter", "verdiendBedrag"];

export function bewaarStraten(straten) {
  localStorage.setItem(SLEUTEL, JSON.stringify(straten));
}

// Bij het eerste gebruik is er nog niets bewaard: dan de voorbeeldstraten.
// Een lege lijst die de gebruiker zelf maakte, blijft leeg.
export function haalStratenOp() {
  const tekst = localStorage.getItem(SLEUTEL);
  if (tekst === null) {
    return voorbeeldStraten();
  }
  try {
    const straten = JSON.parse(tekst);
    if (Array.isArray(straten)) {
      return straten;
    }
  } catch {
    // Kapotte gegevens: hieronder de voorbeeldstraten
  }
  return voorbeeldStraten();
}

export function bewaarRonde(ronde) {
  localStorage.setItem(SLEUTEL_RONDE, JSON.stringify(ronde));
}

// Geeft de bewaarde ronde, of null als er geen ronde is.
// Kapotte gegevens tellen als geen ronde.
export function haalRondeOp() {
  const tekst = localStorage.getItem(SLEUTEL_RONDE);
  if (tekst === null) {
    return null;
  }
  try {
    const ronde = JSON.parse(tekst);
    if (
      ronde !== null &&
      Number.isFinite(ronde.start) &&
      Array.isArray(ronde.pauzes) &&
      (ronde.finish === null || Number.isFinite(ronde.finish))
    ) {
      return ronde;
    }
  } catch {
    // Kapotte gegevens: hieronder null
  }
  return null;
}

export function verwijderRonde() {
  localStorage.removeItem(SLEUTEL_RONDE);
}

// Bewaart de tekst van de vier velden zoals hij is, zodat een leeg veld
// na herladen leeg blijft. Bv. { kilometers: "20", verbruik: "6", ... }
export function bewaarInvoer(invoer) {
  localStorage.setItem(SLEUTEL_INVOER, JSON.stringify(invoer));
}

// Geeft de tekst van de vier velden. Wat ontbreekt of kapot is, wordt "".
export function haalInvoerOp() {
  let bewaard = null;
  try {
    bewaard = JSON.parse(localStorage.getItem(SLEUTEL_INVOER));
  } catch {
    // Kapotte gegevens: hieronder lege velden
  }
  const invoer = {};
  for (const naam of INVOER_VELDEN) {
    const waarde = bewaard?.[naam];
    invoer[naam] = typeof waarde === "string" ? waarde : "";
  }
  return invoer;
}

export function bewaarGeschiedenis(geschiedenis) {
  localStorage.setItem(SLEUTEL_GESCHIEDENIS, JSON.stringify(geschiedenis));
}

// Bij het eerste gebruik is er nog niets bewaard: dan de voorbeeldrondes.
// Heeft de gebruiker alle rondes verwijderd, dan blijft de lijst leeg.
export function haalGeschiedenisOp() {
  const tekst = localStorage.getItem(SLEUTEL_GESCHIEDENIS);
  if (tekst === null) {
    return voorbeeldGeschiedenis();
  }
  try {
    const geschiedenis = JSON.parse(tekst);
    if (Array.isArray(geschiedenis)) {
      return geschiedenis;
    }
  } catch {
    // Kapotte gegevens: hieronder de voorbeeldrondes
  }
  return voorbeeldGeschiedenis();
}
