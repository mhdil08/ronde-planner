// Het scherm: de straten tonen en de knoppen laten werken.
// Tekst van de gebruiker komt altijd via textContent op het scherm.
import { voegStraatToe, wijzigStraat, verwijderStraat, totaalHuizen } from "./straten.js";
import { bewaarStraten, haalStratenOp } from "./opslag.js";

const overzicht = document.getElementById("overzicht");
const lijstMijnRonde = document.getElementById("lijst-mijn-ronde");
const lijstOnderweg = document.getElementById("lijst-onderweg");
const knopStraatToevoegen = document.getElementById("knop-straat-toevoegen");
const formulier = document.getElementById("straat-formulier");
const formulierTitel = document.getElementById("formulier-titel");
const foutmelding = document.getElementById("foutmelding");
const veldNaam = document.getElementById("veld-naam");
const veldGemeente = document.getElementById("veld-gemeente");
const veldHuizen = document.getElementById("veld-huizen");
const knopAnnuleer = document.getElementById("knop-annuleer");

let straten = haalStratenOp();

// null = een nieuwe straat toevoegen, een getal = die straat wijzigen
let teWijzigenId = null;

// Maakt een element met een klasse en een tekst
function maakElement(tag, klasse, tekst) {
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
function maakStraatInfo(straat) {
  const info = maakElement("span", "straat-info");
  info.append(
    maakElement("span", "straat-naam", straat.naam),
    maakElement("span", "straat-gemeente", straat.gemeente)
  );
  return info;
}

// Geeft "1 huis" of bv. "120 huizen"
function tekstHuizen(aantal) {
  return `${aantal} ${aantal === 1 ? "huis" : "huizen"}`;
}

function toonOverzicht() {
  const aantal = straten.length;
  const woordStraten = aantal === 1 ? "straat" : "straten";
  overzicht.textContent = `${aantal} ${woordStraten} · ${tekstHuizen(totaalHuizen(straten))}`;
}

function toonLijstMijnRonde() {
  lijstMijnRonde.replaceChildren();
  if (straten.length === 0) {
    lijstMijnRonde.append(maakElement("li", "lege-lijst", "Voeg eerst een straat toe"));
    return;
  }
  for (const straat of straten) {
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

function toonLijstOnderweg() {
  lijstOnderweg.replaceChildren();
  if (straten.length === 0) {
    lijstOnderweg.append(maakElement("li", "lege-lijst", "Voeg eerst een straat toe"));
    return;
  }
  for (const straat of straten) {
    const vinkje = document.createElement("input");
    vinkje.type = "checkbox";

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

function toonAlles() {
  toonOverzicht();
  toonLijstMijnRonde();
  toonLijstOnderweg();
}

// Nieuwe lijst bewaren en opnieuw tonen
function vervangStraten(nieuweStraten) {
  straten = nieuweStraten;
  bewaarStraten(straten);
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
  formulier.hidden = false;
  veldNaam.focus();
}

function sluitFormulier() {
  formulier.hidden = true;
  formulier.reset();
  toonFout("");
  teWijzigenId = null;
}

// Een lege foutmelding is onzichtbaar (zie style.css)
function toonFout(tekst) {
  foutmelding.textContent = tekst;
}

function vraagVerwijderen(straat) {
  if (confirm(`${straat.naam} (${straat.gemeente}) verwijderen?`)) {
    vervangStraten(verwijderStraat(straten, straat.id).straten);
    if (teWijzigenId === straat.id) {
      sluitFormulier();
    }
  }
}

formulier.addEventListener("submit", (gebeurtenis) => {
  gebeurtenis.preventDefault();
  const gegevens = {
    naam: veldNaam.value,
    gemeente: veldGemeente.value,
    // Een leeg veld wordt NaN, zodat de controle het weigert
    huizen: veldHuizen.value === "" ? NaN : Number(veldHuizen.value)
  };
  const resultaat = teWijzigenId === null
    ? voegStraatToe(straten, gegevens)
    : wijzigStraat(straten, teWijzigenId, gegevens);

  if (resultaat.fout !== null) {
    toonFout(resultaat.fout);
    return;
  }
  vervangStraten(resultaat.straten);
  sluitFormulier();
});

knopStraatToevoegen.addEventListener("click", () => openFormulier(null));
knopAnnuleer.addEventListener("click", sluitFormulier);

toonAlles();
