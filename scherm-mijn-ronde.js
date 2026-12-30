// Het scherm Mijn ronde: het overzicht, de lijst met straten, het formulier
// om een straat toe te voegen of te wijzigen, en de knop Start.
// Gebruikt gegevens.js, gedeeld.js, opslag.js, straten.js, ronde.js,
// scherm-onderweg.js en straat-zoeken.js.
import { toestand } from "./gegevens.js";
import { maakElement, maakStraatInfo, tekstHuizen } from "./gedeeld.js";
import { bewaarStraten } from "./opslag.js";
import { voegStraatToe, wijzigStraat, verwijderStraat, totaalHuizen } from "./straten.js";
import { startRonde } from "./ronde.js";
import { toonLijstOnderweg, vervangRonde } from "./scherm-onderweg.js";
import { veldNaam, veldGemeente, veldHuizen, stopZoeken } from "./straat-zoeken.js";

const overzicht = document.getElementById("overzicht");
const lijstMijnRonde = document.getElementById("lijst-mijn-ronde");
const knopStraatToevoegen = document.getElementById("knop-straat-toevoegen");
export const formulier = document.getElementById("straat-formulier");
const formulierTitel = document.getElementById("formulier-titel");
const foutmelding = document.getElementById("foutmelding");
const knopAnnuleer = document.getElementById("knop-annuleer");
export const startMelding = document.getElementById("start-melding");
const knopStart = document.getElementById("knop-start");

const FOUT_STRAAT_WEG = "Deze straat is verwijderd in een ander tabblad.";

// app.js geeft deze twee functies via startMijnRonde
let toonRonde = () => {};
let toonRondeVanAnderTabblad = () => {};

// null = een nieuwe straat toevoegen, een getal = die straat wijzigen
let teWijzigenId = null;

function toonOverzicht() {
  const aantal = toestand.straten.length;
  const woordStraten = aantal === 1 ? "straat" : "straten";
  overzicht.textContent = `${aantal} ${woordStraten} · ${tekstHuizen(totaalHuizen(toestand.straten))}`;
}

function toonLijstMijnRonde() {
  lijstMijnRonde.replaceChildren();
  if (toestand.straten.length === 0) {
    lijstMijnRonde.append(maakElement("li", "lege-lijst", "Voeg eerst een straat toe"));
    return;
  }
  for (const straat of toestand.straten) {
    const rij = maakElement("li", "straat");

    const knopWijzig = maakElement("button", "knop knop-klein", "Wijzig");
    knopWijzig.type = "button";
    knopWijzig.addEventListener("click", () => openFormulier(straat));

    const knopVerwijder = maakElement("button", "knop knop-klein knop-verwijder", "Verwijder");
    knopVerwijder.type = "button";
    knopVerwijder.addEventListener("click", () => vraagVerwijderen(straat));

    rij.append(
      maakStraatInfo(straat),
      maakElement("span", "straat-huizen", tekstHuizen(straat.huizen)),
      knopWijzig,
      knopVerwijder
    );
    lijstMijnRonde.append(rij);
  }
}

export function toonAlles() {
  toonOverzicht();
  toonLijstMijnRonde();
  toonLijstOnderweg();
}

// Nieuwe lijst bewaren en opnieuw tonen
function vervangStraten(nieuweStraten) {
  toestand.straten = nieuweStraten;
  bewaarStraten(toestand.straten);
  startMelding.textContent = "";
  toonAlles();
}

// Zonder straat: leeg formulier om toe te voegen. Met straat: wijzigen.
function openFormulier(straat) {
  if (straat) {
    teWijzigenId = straat.id;
    formulierTitel.textContent = "Straat wijzigen";
    veldNaam.value = straat.naam;
    veldGemeente.value = straat.gemeente;
    veldHuizen.value = String(straat.huizen);
  } else {
    teWijzigenId = null;
    formulierTitel.textContent = "Straat toevoegen";
    formulier.reset();
  }
  toonFout("");
  stopZoeken();
  formulier.hidden = false;
  veldNaam.focus();
}

export function sluitFormulier() {
  formulier.hidden = true;
  formulier.reset();
  toonFout("");
  stopZoeken();
  teWijzigenId = null;
}

// Een lege foutmelding is onzichtbaar (zie style.css)
function toonFout(tekst) {
  foutmelding.textContent = tekst;
}

function vraagVerwijderen(straat) {
  if (confirm(`${straat.naam} (${straat.gemeente}) verwijderen?`)) {
    vervangStraten(verwijderStraat(toestand.straten, straat.id).straten);
    if (teWijzigenId === straat.id) {
      sluitFormulier();
    }
  }
}

// Het formulier en de knoppen laten werken. app.js roept dit op bij de
// start en geeft toonRonde en toonRondeVanAnderTabblad mee.
export function startMijnRonde(functies) {
  toonRonde = functies.toonRonde;
  toonRondeVanAnderTabblad = functies.toonRondeVanAnderTabblad;

  formulier.addEventListener("submit", (gebeurtenis) => {
    gebeurtenis.preventDefault();
    // Een ander tabblad verwijderde de straat: het formulier blijft open
    if (teWijzigenId !== null && !toestand.straten.some((straat) => straat.id === teWijzigenId)) {
      toonFout(FOUT_STRAAT_WEG);
      return;
    }
    const gegevens = {
      naam: veldNaam.value,
      gemeente: veldGemeente.value,
      // Een leeg veld wordt NaN, zodat de controle het weigert
      huizen: veldHuizen.value === "" ? NaN : Number(veldHuizen.value)
    };
    const resultaat = teWijzigenId === null
      ? voegStraatToe(toestand.straten, gegevens)
      : wijzigStraat(toestand.straten, teWijzigenId, gegevens);

    if (resultaat.fout !== null) {
      toonFout(resultaat.fout);
      return;
    }
    vervangStraten(resultaat.straten);
    sluitFormulier();
    toonRondeVanAnderTabblad();
  });

  knopStraatToevoegen.addEventListener("click", () => openFormulier(null));
  knopAnnuleer.addEventListener("click", () => {
    sluitFormulier();
    toonRondeVanAnderTabblad();
  });

  knopStart.addEventListener("click", () => {
    // Een ander tabblad startte al een ronde: die tonen, geen tweede beginnen
    if (toestand.ronde !== null) {
      toonRonde();
      return;
    }
    const resultaat = startRonde(toestand.straten, Date.now());
    if (resultaat.fout !== null) {
      startMelding.textContent = resultaat.fout;
      return;
    }
    startMelding.textContent = "";
    sluitFormulier();
    vervangRonde(resultaat.ronde);
  });
}
