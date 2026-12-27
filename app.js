// Het scherm: de straten tonen en de knoppen laten werken.
// Tekst van de gebruiker komt altijd via textContent op het scherm.
import { voegStraatToe, wijzigStraat, verwijderStraat, totaalHuizen } from "./straten.js";
import {
  berekenPercentage,
  berekenBenzinekost,
  berekenNettoWinst,
  berekenPerUur,
  toonBedrag
} from "./berekeningen.js";
import {
  bewaarStraten,
  haalStratenOp,
  bewaarRonde,
  haalRondeOp,
  verwijderRonde,
  bewaarInvoer,
  haalInvoerOp
} from "./opslag.js";
import {
  startRonde,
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
  gemisteStraten,
  FOUT_GEEN_STRATEN
} from "./ronde.js";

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
const schermen = document.querySelectorAll(".scherm");
const startMelding = document.getElementById("start-melding");
const knopStart = document.getElementById("knop-start");
const tellerTijd = document.getElementById("teller-tijd");
const tellerPercentage = document.getElementById("teller-percentage");
const knopPauze = document.getElementById("knop-pauze");
const knopFinish = document.getElementById("knop-finish");
const resultaatPercentage = document.getElementById("resultaat-percentage");
const resultaatGemist = document.getElementById("resultaat-gemist");
const resultaatWerktijd = document.getElementById("resultaat-werktijd");
const resultaatBenzinekost = document.getElementById("resultaat-benzinekost");
const resultaatNettoWinst = document.getElementById("resultaat-netto-winst");
const resultaatPerUur = document.getElementById("resultaat-per-uur");
const knopNieuweRonde = document.getElementById("knop-nieuwe-ronde");

// De vier velden van Resultaat, met dezelfde namen als in de opslag
const velden = {
  kilometers: document.getElementById("kilometers"),
  verbruik: document.getElementById("verbruik"),
  prijsPerLiter: document.getElementById("prijs-per-liter"),
  verdiendBedrag: document.getElementById("verdiend-bedrag")
};

const FOUT_GETAL = "Vul een getal van 0 of meer in";
const FOUT_WERKTIJD = "Nog geen werktijd gemeten";

let straten = haalStratenOp();

// null = geen ronde bezig. Zie ronde.js voor de vorm van een ronde.
let ronde = haalRondeOp();

// De interval ververst alleen het scherm, hij telt zelf geen tijd op
let tellerInterval = null;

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

// Tekent de lijst met vinkjes. Alleen bij het laden, als de straten
// veranderen en bij een nieuwe ronde: niet bij elk vinkje, anders verliest
// wie met het toetsenbord werkt zijn plaats.
function toonLijstOnderweg() {
  lijstOnderweg.replaceChildren();
  if (straten.length === 0) {
    lijstOnderweg.append(maakElement("li", "lege-lijst", "Voeg eerst een straat toe"));
    return;
  }
  for (const straat of straten) {
    const vinkje = document.createElement("input");
    vinkje.type = "checkbox";
    vinkje.checked = ronde !== null && isKlaar(ronde, straat.id);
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

function toonAlles() {
  toonOverzicht();
  toonLijstMijnRonde();
  toonLijstOnderweg();
}

// Nieuwe lijst bewaren en opnieuw tonen
function vervangStraten(nieuweStraten) {
  straten = nieuweStraten;
  bewaarStraten(straten);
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

// Toont alleen het scherm met dit id
function toonScherm(id) {
  for (const scherm of schermen) {
    scherm.hidden = scherm.id !== id;
  }
}

function toonTeller() {
  tellerTijd.textContent = toonTijd(werktijdTotNu(ronde, Date.now()));
}

// Geeft bv. "53 %". Zonder huizen de melding uit regel 1.
function tekstPercentage() {
  const percentage = berekenPercentage(gedaneHuizen(ronde, straten), totaalHuizen(straten));
  return percentage === null ? FOUT_GEEN_STRATEN : `${percentage} %`;
}

// Elke gemiste straat op een eigen regel, of "Geen"
function toonGemisteStraten() {
  const gemist = gemisteStraten(ronde, straten);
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

// Bewaart het vinkje en past alleen het percentage aan, de lijst blijft staan
function vinkStraat(id, klaar) {
  ronde = klaar ? vinkAan(ronde, id) : vinkUit(ronde, id);
  bewaarRonde(ronde);
  tellerPercentage.textContent = tekstPercentage();
}

// Kiest het scherm uit de ronde: geen ronde, lopende ronde of gestopte ronde
function toonRonde() {
  clearInterval(tellerInterval);
  tellerInterval = null;

  if (ronde === null) {
    toonScherm("voorbereiden");
    return;
  }
  if (ronde.finish === null) {
    knopPauze.textContent = isGepauzeerd(ronde) ? "Verder" : "Pauze";
    tellerPercentage.textContent = tekstPercentage();
    toonTeller();
    tellerInterval = setInterval(toonTeller, 1000);
    toonScherm("onderweg");
    return;
  }
  resultaatPercentage.textContent = tekstPercentage();
  toonGemisteStraten();
  resultaatWerktijd.textContent = toonTijd(werktijdTotNu(ronde, ronde.finish));
  toonKosten();
  toonScherm("resultaat");
}

// Leest een veld als getal: een leeg veld wordt NaN, zonder melding.
// Een negatief getal geeft een melding onder dat veld.
function leesVeld(veld) {
  const getal = veld.value === "" ? NaN : Number(veld.value);
  const melding = document.getElementById(`melding-${veld.id}`);
  melding.textContent = getal < 0 ? FOUT_GETAL : "";
  return getal;
}

// "–" als er (nog) geen bedrag is, anders bv. "€ 77,84"
function tekstBedrag(bedrag) {
  return bedrag === null ? "–" : toonBedrag(bedrag);
}

// Benzinekost, netto winst en per uur met de regels uit berekeningen.js
function toonKosten() {
  const benzinekost = berekenBenzinekost(
    leesVeld(velden.kilometers),
    leesVeld(velden.verbruik),
    leesVeld(velden.prijsPerLiter)
  );
  const nettoWinst = berekenNettoWinst(leesVeld(velden.verdiendBedrag), benzinekost);
  const werktijd = werktijdTotNu(ronde, ronde.finish);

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

// Bij elke toets bewaren en opnieuw rekenen. De velden staan alleen in
// Resultaat, dus dan is de ronde gestopt.
for (const veld of Object.values(velden)) {
  veld.addEventListener("input", () => {
    bewaarInvoer(leesInvoer());
    toonKosten();
  });
}

// Nieuwe ronde bewaren (of wissen bij null) en opnieuw tonen
function vervangRonde(nieuweRonde) {
  ronde = nieuweRonde;
  if (ronde === null) {
    verwijderRonde();
  } else {
    bewaarRonde(ronde);
  }
  toonRonde();
}

knopStart.addEventListener("click", () => {
  const resultaat = startRonde(straten, Date.now());
  if (resultaat.fout !== null) {
    startMelding.textContent = resultaat.fout;
    return;
  }
  startMelding.textContent = "";
  sluitFormulier();
  vervangRonde(resultaat.ronde);
});

knopPauze.addEventListener("click", () => {
  const nu = Date.now();
  vervangRonde(isGepauzeerd(ronde) ? hervatRonde(ronde, nu) : pauzeerRonde(ronde, nu));
});

knopFinish.addEventListener("click", () => {
  if (confirm("Ronde stoppen?")) {
    vervangRonde(stopRonde(ronde, Date.now()));
  }
});

// Nieuwe ronde: de ronde wissen en de vinkjes leeg opnieuw tekenen.
// Alleen de kilometers worden leeg, de andere velden blijven staan.
knopNieuweRonde.addEventListener("click", () => {
  velden.kilometers.value = "";
  bewaarInvoer(leesInvoer());
  vervangRonde(null);
  toonLijstOnderweg();
});

// De bewaarde invoer terugzetten voor er iets getoond wordt
const invoer = haalInvoerOp();
for (const [naam, veld] of Object.entries(velden)) {
  veld.value = invoer[naam];
}

toonAlles();
toonRonde();
