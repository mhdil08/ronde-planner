// Het scherm Onderweg: de lijst met vinkjes, de weg met het percentage, de
// teller en de knoppen Pauze en Finish. Hier wordt ook een nieuwe ronde
// bewaard (vervangRonde), ook voor Mijn ronde en Resultaat.
// Gebruikt gegevens.js, gedeeld.js, opslag.js, straten.js, berekeningen.js
// en ronde.js.
import { toestand } from "./gegevens.js";
import { maakElement, maakStraatInfo } from "./gedeeld.js";
import { bewaarRonde, verwijderRonde } from "./opslag.js";
import { totaalHuizen } from "./straten.js";
import { berekenPercentage } from "./berekeningen.js";
import {
  pauzeerRonde,
  hervatRonde,
  stopRonde,
  isGepauzeerd,
  werktijdTotNu,
  toonTijd,
  isKlaar,
  vinkAan,
  vinkUit,
  gedaneHuizen,
  FOUT_GEEN_STRATEN
} from "./ronde.js";

const lijstOnderweg = document.getElementById("lijst-onderweg");
const tellerTijd = document.getElementById("teller-tijd");
const tellerPercentage = document.getElementById("teller-percentage");
const wegVak = document.getElementById("weg-vak");
const wegKlaar = document.getElementById("weg-klaar");
export const knopPauze = document.getElementById("knop-pauze");
const knopFinish = document.getElementById("knop-finish");

// Kiest het scherm uit de ronde. app.js geeft de functie via startOnderweg.
let toonRonde = () => {};

// Tekent de lijst met vinkjes. Alleen bij het laden, als de straten
// veranderen en bij een nieuwe ronde: niet bij elk vinkje, anders verliest
// wie met het toetsenbord werkt zijn plaats.
export function toonLijstOnderweg() {
  lijstOnderweg.replaceChildren();
  if (toestand.straten.length === 0) {
    lijstOnderweg.append(maakElement("li", "lege-lijst", "Voeg eerst een straat toe"));
    return;
  }
  for (const straat of toestand.straten) {
    const vinkje = document.createElement("input");
    vinkje.type = "checkbox";
    vinkje.checked = toestand.ronde !== null && isKlaar(toestand.ronde, straat.id);
    vinkje.addEventListener("change", () => vinkStraat(straat.id, vinkje.checked));

    const tikvak = maakElement("label", "tikvak");
    tikvak.append(
      vinkje,
      maakStraatInfo(straat),
      maakElement("span", "straat-huizen", String(straat.huizen))
    );

    const rij = document.createElement("li");
    rij.append(tikvak);
    lijstOnderweg.append(rij);
  }
}

export function toonTeller() {
  tellerTijd.textContent = toonTijd(werktijdTotNu(toestand.ronde, Date.now()));
}

// Het percentage met regel 1, of null zonder huizen
function huidigPercentage() {
  return berekenPercentage(gedaneHuizen(toestand.ronde, toestand.straten), totaalHuizen(toestand.straten));
}

// Geeft bv. "53 %". Zonder huizen de melding uit regel 1.
export function tekstPercentage() {
  const percentage = huidigPercentage();
  return percentage === null ? FOUT_GEEN_STRATEN : `${percentage} %`;
}

// Onderweg: de tekst in het midden van de weg en de stand van de weg.
// Dit bestand zet alleen --klaar, style.css tekent en laat de wagen rijden.
// Zonder huizen: de melding in kleinere letters en de weg op 0 %.
export function toonPercentageOnderweg() {
  const percentage = huidigPercentage();
  tellerPercentage.textContent = tekstPercentage();
  tellerPercentage.toggleAttribute("data-melding", percentage === null);
  wegVak.style.setProperty("--klaar", String(percentage ?? 0));
  wegKlaar.textContent = percentage === 100 ? "Alle straten zijn klaar" : "";
}

// Bewaart het vinkje en past alleen het percentage aan, de lijst blijft staan
function vinkStraat(id, klaar) {
  toestand.ronde = klaar ? vinkAan(toestand.ronde, id) : vinkUit(toestand.ronde, id);
  bewaarRonde(toestand.ronde);
  toonPercentageOnderweg();
}

// Nieuwe ronde bewaren (of wissen bij null) en opnieuw tonen
export function vervangRonde(nieuweRonde) {
  toestand.ronde = nieuweRonde;
  if (toestand.ronde === null) {
    verwijderRonde();
  } else {
    bewaarRonde(toestand.ronde);
  }
  toonRonde();
}

// De knoppen Pauze en Finish laten werken. app.js roept dit op bij de
// start en geeft de functie die het scherm uit de ronde kiest.
export function startOnderweg(functie) {
  toonRonde = functie;

  knopPauze.addEventListener("click", () => {
    const nu = Date.now();
    vervangRonde(isGepauzeerd(toestand.ronde) ? hervatRonde(toestand.ronde, nu) : pauzeerRonde(toestand.ronde, nu));
  });

  knopFinish.addEventListener("click", () => {
    if (confirm("Ronde stoppen?")) {
      vervangRonde(stopRonde(toestand.ronde, Date.now()));
    }
  });
}
