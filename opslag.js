// Straten en de lopende ronde bewaren en ophalen in de browser met localStorage
import { voorbeeldStraten } from "./straten.js";

const SLEUTEL = "rondePlanner.straten";
const SLEUTEL_RONDE = "rondePlanner.ronde";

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
