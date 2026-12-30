// Het scherm Geschiedenis: het gemiddelde tempo, de grafiek "Huizen per
// uur" en de bewaarde rondes, met een knop om een ronde te verwijderen.
// Gebruikt gegevens.js, gedeeld.js, opslag.js, ronde.js en geschiedenis.js.
import { toestand } from "./gegevens.js";
import { maakElement, maakRij, tekstBedrag, tekstHuizen } from "./gedeeld.js";
import { bewaarGeschiedenis } from "./opslag.js";
import { toonTijd } from "./ronde.js";
import {
  berekenUitkomst,
  berekenTempo,
  verwijder,
  nieuwsteEerst,
  toonDatum,
  maakGrafiek
} from "./geschiedenis.js";

const titelGeschiedenis = document.getElementById("titel-geschiedenis");
const tempo = document.getElementById("tempo");
const lijstGeschiedenis = document.getElementById("lijst-geschiedenis");
export const grafiek = document.getElementById("grafiek");
const lijstStaven = document.getElementById("staven");
const gemiddeldeLijn = document.getElementById("gemiddelde-lijn");

export const FOUT_WERKTIJD = "Nog geen werktijd gemeten";
const GEEN_TEMPO = "Nog geen tempo: er is nog geen ronde van minstens 5 minuten.";

// Nieuwe lijst bewaren. Het scherm wordt getekend als het opent.
export function vervangGeschiedenis(nieuweGeschiedenis) {
  toestand.geschiedenis = nieuweGeschiedenis;
  bewaarGeschiedenis(toestand.geschiedenis);
}

// Eén bewaarde ronde: datum, werktijd, percentage, netto winst en per uur.
// Die drie laatste worden opnieuw berekend, ze zijn niet bewaard.
function maakRondeKaart(item) {
  const uitkomst = berekenUitkomst(item);
  const datum = toonDatum(item.datum);

  const kop = maakElement("div", "ronde-kop");
  kop.append(maakElement("span", "ronde-datum", datum));
  if (item.voorbeeld === true) {
    kop.append(maakElement("span", "label-voorbeeld", "Voorbeeld"));
  }

  const gegevens = maakElement("dl", "resultaten");
  gegevens.append(
    maakRij("Werktijd", toonTijd(item.werktijd)),
    maakRij("Percentage gedaan", uitkomst.percentage === null ? "–" : `${uitkomst.percentage} %`),
    maakRij("Netto winst", tekstBedrag(uitkomst.nettoWinst)),
    maakRij("Per uur", item.werktijd <= 0 ? FOUT_WERKTIJD : tekstBedrag(uitkomst.perUur))
  );

  const knopVerwijder = maakElement("button", "knop knop-klein knop-verwijder", "Verwijder");
  knopVerwijder.type = "button";
  // Er staan meerdere knoppen "Verwijder": zeg bij welke ronde deze hoort
  knopVerwijder.setAttribute("aria-label", `Verwijder ronde van ${datum}`);
  knopVerwijder.addEventListener("click", () => vraagRondeVerwijderen(item));

  const kaart = maakElement("li", "ronde-kaart");
  kaart.append(kop, gegevens, knopVerwijder);
  return kaart;
}

// Eén ronde in de grafiek: het tempo boven de staaf, de datum eronder.
// Dit bestand zet alleen de hoogte in procent, de CSS doet de rest. Een
// schermlezer leest alleen de zin, bv. "18/12: 150 huizen per uur".
function maakStaaf(staaf) {
  const getal = maakElement("span", "staaf-getal", String(staaf.tempo));
  const balk = maakElement("span", "staaf");
  balk.style.setProperty("--hoogte", `${staaf.hoogte}%`);
  const vak = maakElement("span", "staaf-vak");
  vak.append(getal, balk);
  vak.setAttribute("aria-hidden", "true");
  const datum = maakElement("span", "staaf-datum", staaf.datum);
  datum.setAttribute("aria-hidden", "true");

  const zin = `${staaf.datum}: ${tekstHuizen(staaf.tempo)} per uur`;
  const kolom = maakElement("li", "staaf-kolom");
  kolom.append(maakElement("span", "alleen-schermlezer", zin), vak, datum);
  return kolom;
}

// De grafiek "Huizen per uur", met de titel weg als er geen grafiek is.
// Altijd zonder groeien: dat gebeurt alleen bij het openen van het scherm
// (zie openGeschiedenis), niet na het verwijderen van een ronde.
function toonGrafiek() {
  const gegevens = maakGrafiek(toestand.geschiedenis);
  grafiek.classList.remove("groeit");
  grafiek.hidden = gegevens === null;
  if (gegevens === null) {
    lijstStaven.replaceChildren();
    return;
  }
  lijstStaven.replaceChildren(...gegevens.staven.map(maakStaaf));
  gemiddeldeLijn.style.setProperty("--hoogte", `${gegevens.gemiddelde.hoogte}%`);
}

// Tempo bovenaan, de grafiek en de rondes eronder, nieuwste eerst
export function toonGeschiedenis() {
  const huizenPerUur = berekenTempo(toestand.geschiedenis);
  tempo.textContent = huizenPerUur === null
    ? GEEN_TEMPO
    : `Gemiddeld tempo: ${tekstHuizen(huizenPerUur)} per uur`;
  toonGrafiek();

  if (toestand.geschiedenis.length === 0) {
    lijstGeschiedenis.replaceChildren(maakElement("li", "lege-lijst", "Nog geen rondes bewaard"));
    return;
  }
  lijstGeschiedenis.replaceChildren(...nieuwsteEerst(toestand.geschiedenis).map(maakRondeKaart));
}

function vraagRondeVerwijderen(item) {
  if (confirm(`Ronde van ${toonDatum(item.datum)} verwijderen?`)) {
    vervangGeschiedenis(verwijder(toestand.geschiedenis, item.id));
    toonGeschiedenis();
    // De knop is weg: de focus naar de titel van het scherm
    titelGeschiedenis.focus();
  }
}
