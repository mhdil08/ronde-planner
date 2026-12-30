// Het scherm Resultaat: de gemiste straten, de vier velden (kilometers,
// verbruik, prijs per liter, verdiend bedrag), de kosten en de knop
// Nieuwe ronde.
// Gebruikt gegevens.js, gedeeld.js, opslag.js, berekeningen.js, ronde.js,
// geschiedenis.js, scherm-geschiedenis.js en scherm-onderweg.js.
import { toestand } from "./gegevens.js";
import { maakElement, tekstHuizen, tekstBedrag } from "./gedeeld.js";
import { bewaarInvoer } from "./opslag.js";
import { berekenBenzinekost, berekenNettoWinst, berekenPerUur } from "./berekeningen.js";
import { werktijdTotNu, gemisteStraten } from "./ronde.js";
import { maakGeschiedenisRonde, voegToe } from "./geschiedenis.js";
import { FOUT_WERKTIJD, vervangGeschiedenis } from "./scherm-geschiedenis.js";
import { vervangRonde, toonLijstOnderweg } from "./scherm-onderweg.js";

export const resultaatPercentage = document.getElementById("resultaat-percentage");
const resultaatGemist = document.getElementById("resultaat-gemist");
export const resultaatWerktijd = document.getElementById("resultaat-werktijd");
const resultaatBenzinekost = document.getElementById("resultaat-benzinekost");
const resultaatNettoWinst = document.getElementById("resultaat-netto-winst");
const resultaatPerUur = document.getElementById("resultaat-per-uur");
const knopNieuweRonde = document.getElementById("knop-nieuwe-ronde");

// De vier velden van Resultaat, met dezelfde namen als in de opslag
export const velden = {
  kilometers: document.getElementById("kilometers"),
  verbruik: document.getElementById("verbruik"),
  prijsPerLiter: document.getElementById("prijs-per-liter"),
  verdiendBedrag: document.getElementById("verdiend-bedrag")
};

const FOUT_GETAL = "Vul een getal van 0 of meer in";

// Elke gemiste straat op een eigen regel, of "Geen"
export function toonGemisteStraten() {
  const gemist = gemisteStraten(toestand.ronde, toestand.straten);
  if (gemist.length === 0) {
    resultaatGemist.textContent = "Geen";
    return;
  }
  resultaatGemist.replaceChildren(
    ...gemist.map((straat) =>
      maakElement("div", null, `${straat.naam}, ${straat.gemeente}: ${tekstHuizen(straat.huizen)}`)
    )
  );
}

// Leest een veld als getal: een leeg veld wordt NaN, zonder melding.
// Een negatief getal geeft een melding onder dat veld.
function leesVeld(veld) {
  const getal = veld.value === "" ? NaN : Number(veld.value);
  const melding = document.getElementById(`melding-${veld.id}`);
  melding.textContent = getal < 0 ? FOUT_GETAL : "";
  return getal;
}

// Benzinekost, netto winst en per uur met de regels uit berekeningen.js
export function toonKosten() {
  const benzinekost = berekenBenzinekost(
    leesVeld(velden.kilometers),
    leesVeld(velden.verbruik),
    leesVeld(velden.prijsPerLiter)
  );
  const nettoWinst = berekenNettoWinst(leesVeld(velden.verdiendBedrag), benzinekost);
  const werktijd = werktijdTotNu(toestand.ronde, toestand.ronde.finish);

  resultaatBenzinekost.textContent = tekstBedrag(benzinekost);
  resultaatNettoWinst.textContent = tekstBedrag(nettoWinst);
  resultaatPerUur.textContent = werktijd <= 0
    ? FOUT_WERKTIJD
    : tekstBedrag(berekenPerUur(nettoWinst, werktijd));
}

// De tekst van de vier velden, om te bewaren
function leesInvoer() {
  const invoer = {};
  for (const [naam, veld] of Object.entries(velden)) {
    invoer[naam] = veld.value;
  }
  return invoer;
}

// De velden en de knop Nieuwe ronde laten werken. app.js roept dit op bij
// de start.
export function startResultaat() {
  // Bij elke toets bewaren en opnieuw rekenen. De velden staan alleen in
  // Resultaat, dus dan is de ronde gestopt.
  for (const veld of Object.values(velden)) {
    veld.addEventListener("input", () => {
      bewaarInvoer(leesInvoer());
      toonKosten();
    });
  }

  // Nieuwe ronde: de ronde eerst in de geschiedenis bewaren, dan wissen en de
  // vinkjes leeg opnieuw tekenen. Alleen de kilometers worden leeg, de andere
  // velden blijven staan. Zonder gestopte ronde (bv. een dubbele klik) wordt
  // er niets bewaard.
  knopNieuweRonde.addEventListener("click", () => {
    if (toestand.ronde !== null && toestand.ronde.finish !== null) {
      vervangGeschiedenis(voegToe(toestand.geschiedenis, maakGeschiedenisRonde(toestand.ronde, toestand.straten, leesInvoer())));
    }
    velden.kilometers.value = "";
    bewaarInvoer(leesInvoer());
    vervangRonde(null);
    toonLijstOnderweg();
  });
}
