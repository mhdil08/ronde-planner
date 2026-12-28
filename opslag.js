// Straten, de lopende ronde, de invoer van Resultaat, de geschiedenis en
// de invoer van de planning bewaren en ophalen in de browser met localStorage
import { voorbeeldStraten } from "./straten.js";
import { voorbeeldGeschiedenis } from "./geschiedenis.js";
import { standaardPlanning } from "./planning.js";

const SLEUTEL = "rondePlanner.straten";
const SLEUTEL_RONDE = "rondePlanner.ronde";
const SLEUTEL_INVOER = "rondePlanner.invoer";
const SLEUTEL_GESCHIEDENIS = "rondePlanner.geschiedenis";
const SLEUTEL_PLANNING = "rondePlanner.planning";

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

// Bewaart alleen wat de gebruiker invult: { dagen, deadline, tempo }.
// tempo is de tekst van het veld, "" als de gebruiker niets zelf invult.
// De planning zelf wordt niet bewaard, de app berekent ze telkens opnieuw.
export function bewaarPlanning(invoer) {
  localStorage.setItem(SLEUTEL_PLANNING, JSON.stringify(invoer));
}

// Bij het eerste gebruik of bij kapotte gegevens: morgen en overmorgen,
// elk 3 uur, deadline overmorgen en geen eigen tempo.
export function haalPlanningOp(vandaag) {
  try {
    const bewaard = JSON.parse(localStorage.getItem(SLEUTEL_PLANNING));
    if (
      bewaard !== null &&
      Array.isArray(bewaard.dagen) &&
      typeof bewaard.deadline === "string" &&
      typeof bewaard.tempo === "string"
    ) {
      // Een kapotte dag valt weg, de andere blijven
      const dagen = bewaard.dagen.filter((dag) =>
        dag !== null &&
        Number.isFinite(dag.id) &&
        typeof dag.datum === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(dag.datum) &&
        Number.isFinite(dag.uren)
      );
      return { dagen, deadline: bewaard.deadline, tempo: bewaard.tempo };
    }
  } catch {
    // Kapotte gegevens: hieronder de standaardplanning
  }
  return { ...standaardPlanning(vandaag), tempo: "" };
}
