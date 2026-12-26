// Straten bewaren en ophalen in de browser met localStorage
import { voorbeeldStraten } from "./straten.js";

const SLEUTEL = "rondePlanner.straten";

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
