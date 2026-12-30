// Kleine functies die meerdere schermen gebruiken: elementen maken en
// getallen als tekst tonen. Tekst komt altijd via textContent op het scherm.
// Gebruikt berekeningen.js (toonBedrag).
import { toonBedrag } from "./berekeningen.js";

// Maakt een element met een klasse en een tekst
export function maakElement(tag, klasse, tekst) {
  const element = document.createElement(tag);
  if (klasse) {
    element.className = klasse;
  }
  if (tekst !== undefined) {
    element.textContent = tekst;
  }
  return element;
}

// Naam bovenaan, gemeente eronder
export function maakStraatInfo(straat) {
  const info = maakElement("span", "straat-info");
  info.append(
    maakElement("span", "straat-naam", straat.naam),
    maakElement("span", "straat-gemeente", straat.gemeente)
  );
  return info;
}

// Geeft "1 huis" of bv. "120 huizen"
export function tekstHuizen(aantal) {
  return `${aantal} ${aantal === 1 ? "huis" : "huizen"}`;
}

// "–" als er (nog) geen bedrag is, anders bv. "€ 77,84"
export function tekstBedrag(bedrag) {
  return bedrag === null ? "–" : toonBedrag(bedrag);
}

// Een rij met een label links en een waarde rechts, zoals in Resultaat
export function maakRij(label, waarde) {
  const rij = maakElement("div", "rij");
  rij.append(maakElement("dt", null, label), maakElement("dd", null, waarde));
  return rij;
}
