// Het scherm: de straten tonen en de knoppen laten werken.
// Tekst van de gebruiker komt altijd via textContent op het scherm.
import { voegStraatToe, wijzigStraat, verwijderStraat, totaalHuizen } from "./straten.js";
import {
  berekenPercentage,
  berekenBenzinekost,
  berekenNettoWinst,
  berekenPerUur
} from "./berekeningen.js";
import {
  bewaarStraten,
  haalStratenOp,
  bewaarRonde,
  haalRondeOp,
  verwijderRonde,
  bewaarInvoer,
  haalInvoerOp,
  haalGeschiedenisOp,
  bewaarPlanning,
  haalPlanningOp,
  bijOpslagFout,
  bijWijzigingInAnderTabblad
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
import { maakZoeker, haalAantalAdressen, BRON } from "./zoeken.js";
import { maakGeschiedenisRonde, voegToe } from "./geschiedenis.js";
import { datumVan } from "./planning.js";
import { toestand } from "./gegevens.js";
import { maakElement, maakStraatInfo, tekstHuizen, tekstBedrag } from "./gedeeld.js";
import {
  grafiek,
  FOUT_WERKTIJD,
  vervangGeschiedenis,
  toonGeschiedenis
} from "./scherm-geschiedenis.js";
import {
  veldTempo,
  veldDeadline,
  startPlanning,
  toonPlanning,
  zetTempoVeld,
  sluitDagFormulier
} from "./scherm-planning.js";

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
const suggestiesVak = document.getElementById("suggesties-vak");
const lijstSuggesties = document.getElementById("suggesties");
const bronSuggesties = document.getElementById("bron-suggesties");
const hintHuizen = document.getElementById("hint-huizen");
const schermen = document.querySelectorAll(".scherm");
const startMelding = document.getElementById("start-melding");
const knopStart = document.getElementById("knop-start");
const tellerTijd = document.getElementById("teller-tijd");
const tellerPercentage = document.getElementById("teller-percentage");
const wegVak = document.getElementById("weg-vak");
const wegKlaar = document.getElementById("weg-klaar");
const knopPauze = document.getElementById("knop-pauze");
const knopFinish = document.getElementById("knop-finish");
const resultaatPercentage = document.getElementById("resultaat-percentage");
const resultaatGemist = document.getElementById("resultaat-gemist");
const resultaatWerktijd = document.getElementById("resultaat-werktijd");
const resultaatBenzinekost = document.getElementById("resultaat-benzinekost");
const resultaatNettoWinst = document.getElementById("resultaat-netto-winst");
const resultaatPerUur = document.getElementById("resultaat-per-uur");
const knopNieuweRonde = document.getElementById("knop-nieuwe-ronde");
const navigatie = document.getElementById("navigatie");
const navKnoppen = navigatie.querySelectorAll(".nav-knop");
const inhoud = document.getElementById("inhoud");
const opslagMelding = document.getElementById("opslag-melding");

// De vier velden van Resultaat, met dezelfde namen als in de opslag
const velden = {
  kilometers: document.getElementById("kilometers"),
  verbruik: document.getElementById("verbruik"),
  prijsPerLiter: document.getElementById("prijs-per-liter"),
  verdiendBedrag: document.getElementById("verdiend-bedrag")
};

const FOUT_GETAL = "Vul een getal van 0 of meer in";
const FOUT_OPSLAG = "Je gegevens worden niet bewaard in deze browser.";
const FOUT_STRAAT_WEG = "Deze straat is verwijderd in een ander tabblad.";

// Lukt lezen of bewaren niet, dan werkt de app verder in het geheugen.
// De melding verschijnt hoogstens één keer en blijft tot de pagina herlaadt.
// Vóór het eerste lezen, zodat ook een fout bij het laden gemeld wordt.
bijOpslagFout(() => {
  if (opslagMelding.textContent === "") {
    opslagMelding.textContent = FOUT_OPSLAG;
  }
});

// De gegevens lezen. Zie gegevens.js voor wat ze betekenen.
toestand.straten = haalStratenOp();
toestand.geschiedenis = haalGeschiedenisOp();
toestand.ronde = haalRondeOp();

// De interval ververst alleen het scherm, hij telt zelf geen tijd op
let tellerInterval = null;

// null = een nieuwe straat toevoegen, een getal = die straat wijzigen
let teWijzigenId = null;

// Straat zoeken: de suggesties die nu getoond worden en welke actief is
// (-1 = geen). Het nummer van de laatste vraag naar een aantal: een ouder
// antwoord wordt genegeerd.
const zoeker = maakZoeker({ toon: toonSuggesties });
let suggesties = [];
let actieveSuggestie = -1;
let aantalNummer = 0;

// Typte de gebruiker zelf een aantal na het kiezen van een suggestie?
// Dan overschrijft het voorstel dat getal nooit.
let huizenZelfGetypt = false;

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

// Tekent de lijst met vinkjes. Alleen bij het laden, als de straten
// veranderen en bij een nieuwe ronde: niet bij elk vinkje, anders verliest
// wie met het toetsenbord werkt zijn plaats.
function toonLijstOnderweg() {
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

function toonAlles() {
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

function sluitFormulier() {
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

// Startte een ander tabblad een ronde terwijl dit formulier open was, dan
// nu pas naar Onderweg: zo ging de getypte tekst niet verloren
function toonRondeVanAnderTabblad() {
  if (toestand.ronde !== null && openScherm === "voorbereiden") {
    toonRonde();
  }
}

knopStraatToevoegen.addEventListener("click", () => openFormulier(null));
knopAnnuleer.addEventListener("click", () => {
  sluitFormulier();
  toonRondeVanAnderTabblad();
});

// --- Straat zoeken bij Digitaal Vlaanderen ---

// Toont de suggesties onder het veld. Een lege lijst sluit het vak.
function toonSuggesties(nieuweSuggesties) {
  suggesties = nieuweSuggesties;
  actieveSuggestie = -1;
  lijstSuggesties.replaceChildren(
    ...suggesties.map((suggestie, index) => {
      const optie = maakElement("li");
      optie.id = `suggestie-${index}`;
      optie.setAttribute("role", "option");
      optie.setAttribute("aria-selected", "false");
      optie.append(maakStraatInfo({ naam: suggestie.straat, gemeente: suggestie.gemeente }));
      // Zo blijft de focus in het veld tot de klik klaar is
      optie.addEventListener("mousedown", (gebeurtenis) => gebeurtenis.preventDefault());
      optie.addEventListener("click", () => kiesSuggestie(index));
      return optie;
    })
  );
  const open = suggesties.length > 0;
  suggestiesVak.hidden = !open;
  veldNaam.setAttribute("aria-expanded", String(open));
  veldNaam.removeAttribute("aria-activedescendant");
}

// Markeert de suggestie met de pijltjes
function zetActief(index) {
  actieveSuggestie = index;
  lijstSuggesties.querySelectorAll("li").forEach((optie, i) => {
    const actief = i === index;
    optie.classList.toggle("actief", actief);
    optie.setAttribute("aria-selected", String(actief));
    if (actief) {
      veldNaam.setAttribute("aria-activedescendant", optie.id);
      optie.scrollIntoView({ block: "nearest" });
    }
  });
}

// Sluit de suggesties en negeert antwoorden die nog onderweg zijn
function sluitSuggesties() {
  zoeker.stop();
  toonSuggesties([]);
}

// Alles van het zoeken stoppen, bv. als het formulier opent of sluit
function stopZoeken() {
  sluitSuggesties();
  aantalNummer += 1;
  huizenZelfGetypt = false;
  hintHuizen.textContent = "";
}

// Vult straat en gemeente in en vraagt het aantal adressen als voorstel
async function kiesSuggestie(index) {
  const gekozen = suggesties[index];
  sluitSuggesties();
  veldNaam.value = gekozen.straat;
  veldGemeente.value = gekozen.gemeente;
  // Leeg maken: anders blijft bij het wijzigen het aantal van de oude straat staan
  veldHuizen.value = "";
  huizenZelfGetypt = false;
  hintHuizen.textContent = "Aantal adressen ophalen…";
  veldHuizen.focus();

  aantalNummer += 1;
  const nummer = aantalNummer;
  const aantal = await haalAantalAdressen(gekozen.straat, gekozen.gemeente);
  if (nummer !== aantalNummer) {
    return;
  }
  if (aantal === null) {
    hintHuizen.textContent = "Geen aantal gevonden. Vul het aantal huizen zelf in.";
    return;
  }
  if (!huizenZelfGetypt) {
    veldHuizen.value = String(aantal);
  }
  const woord = aantal === 1 ? "adres" : "adressen";
  hintHuizen.textContent =
    `Voorstel van Digitaal Vlaanderen: ${aantal} ${woord}. ` +
    "Busnummers tellen mee, dus pas het aan als het niet klopt.";
}

// Typen in de straatnaam: zoeken. Een oud voorstel past dan niet meer.
veldNaam.addEventListener("input", () => {
  aantalNummer += 1;
  hintHuizen.textContent = "";
  zoeker.zoek(veldNaam.value);
});

// Pijltjes, Enter en Escape in de suggesties
veldNaam.addEventListener("keydown", (gebeurtenis) => {
  if (suggestiesVak.hidden) {
    return;
  }
  const aantalOpties = suggesties.length;
  if (gebeurtenis.key === "ArrowDown") {
    gebeurtenis.preventDefault();
    zetActief((actieveSuggestie + 1) % aantalOpties);
  } else if (gebeurtenis.key === "ArrowUp") {
    gebeurtenis.preventDefault();
    zetActief(actieveSuggestie <= 0 ? aantalOpties - 1 : actieveSuggestie - 1);
  } else if (gebeurtenis.key === "Enter" && actieveSuggestie >= 0) {
    // Niet het formulier bewaren, maar de suggestie overnemen
    gebeurtenis.preventDefault();
    kiesSuggestie(actieveSuggestie);
  } else if (gebeurtenis.key === "Escape") {
    gebeurtenis.preventDefault();
    sluitSuggesties();
  }
});

// Het veld verlaten sluit de suggesties
veldNaam.addEventListener("blur", sluitSuggesties);

// Een getal dat de gebruiker zelf typt, overschrijft het voorstel nooit
veldHuizen.addEventListener("input", () => {
  huizenZelfGetypt = true;
});

bronSuggesties.textContent = BRON;

// --- Schermen en navigatie ---

// Het scherm dat nu open is. In index.html is dat Mijn ronde.
let openScherm = "voorbereiden";

// Een dubbele klik: de tweede klik valt op het nieuwe scherm, bv. op een
// knop "Verwijder" of "Start" die net op die plaats staat. Zo lang na een
// wissel telt een klik in de inhoud niet.
const WACHTTIJD_NA_WISSEL = 500;
let klikkenNegerenTot = 0;

// De knop in de navigatie bij een scherm: Mijn ronde, Onderweg en
// Resultaat vallen onder "Ronde"
function tabVan(schermId) {
  return schermId === "planning" || schermId === "geschiedenis" ? schermId : "ronde";
}

// Toont alleen het scherm met dit id. Is het een ander scherm dan nu: open
// formulieren dicht, bovenaan beginnen en de knop in de navigatie aanduiden.
// Pauze en Verder tonen hetzelfde scherm opnieuw, dan verandert er niets.
function toonScherm(id) {
  for (const scherm of schermen) {
    scherm.hidden = scherm.id !== id;
  }
  if (id === openScherm) {
    return;
  }
  openScherm = id;
  sluitFormulier();
  sluitDagFormulier();
  window.scrollTo(0, 0);
  klikkenNegerenTot = performance.now() + WACHTTIJD_NA_WISSEL;

  const tab = tabVan(id);
  for (const knop of navKnoppen) {
    if (knop.dataset.tab === tab) {
      knop.setAttribute("aria-current", "page");
    } else {
      knop.removeAttribute("aria-current");
    }
  }
}

// Een klik op de knop die al open is, doet niets: een open formulier
// blijft open. "Ronde" kiest het scherm uit de ronde, de tijd loopt door.
function kiesTab(tab) {
  if (tab === tabVan(openScherm)) {
    return;
  }
  if (tab === "ronde") {
    toonRonde();
  } else if (tab === "planning") {
    openPlanning();
  } else {
    openGeschiedenis();
  }
}

for (const knop of navKnoppen) {
  knop.addEventListener("click", () => kiesTab(knop.dataset.tab));
}

// Vangt de klik op voor hij bij een knop of vinkje komt (capture)
inhoud.addEventListener("click", (gebeurtenis) => {
  if (performance.now() < klikkenNegerenTot) {
    gebeurtenis.preventDefault();
    gebeurtenis.stopPropagation();
  }
}, true);

function toonTeller() {
  tellerTijd.textContent = toonTijd(werktijdTotNu(toestand.ronde, Date.now()));
}

// Het percentage met regel 1, of null zonder huizen
function huidigPercentage() {
  return berekenPercentage(gedaneHuizen(toestand.ronde, toestand.straten), totaalHuizen(toestand.straten));
}

// Geeft bv. "53 %". Zonder huizen de melding uit regel 1.
function tekstPercentage() {
  const percentage = huidigPercentage();
  return percentage === null ? FOUT_GEEN_STRATEN : `${percentage} %`;
}

// Onderweg: de tekst in het midden van de weg en de stand van de weg.
// app.js zet alleen --klaar, style.css tekent en laat de wagen rijden.
// Zonder huizen: de melding in kleinere letters en de weg op 0 %.
function toonPercentageOnderweg() {
  const percentage = huidigPercentage();
  tellerPercentage.textContent = tekstPercentage();
  tellerPercentage.toggleAttribute("data-melding", percentage === null);
  wegVak.style.setProperty("--klaar", String(percentage ?? 0));
  wegKlaar.textContent = percentage === 100 ? "Alle straten zijn klaar" : "";
}

// Elke gemiste straat op een eigen regel, of "Geen"
function toonGemisteStraten() {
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

// Bewaart het vinkje en past alleen het percentage aan, de lijst blijft staan
function vinkStraat(id, klaar) {
  toestand.ronde = klaar ? vinkAan(toestand.ronde, id) : vinkUit(toestand.ronde, id);
  bewaarRonde(toestand.ronde);
  toonPercentageOnderweg();
}

// Kiest het scherm uit de ronde: geen ronde, lopende ronde of gestopte ronde
function toonRonde() {
  clearInterval(tellerInterval);
  tellerInterval = null;

  if (toestand.ronde === null) {
    toonScherm("voorbereiden");
    return;
  }
  if (toestand.ronde.finish === null) {
    knopPauze.textContent = isGepauzeerd(toestand.ronde) ? "Verder" : "Pauze";
    // Voor het scherm zichtbaar wordt: dan rijdt de wagen niet vanaf 0
    toonPercentageOnderweg();
    toonTeller();
    tellerInterval = setInterval(toonTeller, 1000);
    toonScherm("onderweg");
    return;
  }
  resultaatPercentage.textContent = tekstPercentage();
  toonGemisteStraten();
  resultaatWerktijd.textContent = toonTijd(werktijdTotNu(toestand.ronde, toestand.ronde.finish));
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

// Benzinekost, netto winst en per uur met de regels uit berekeningen.js
function toonKosten() {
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
  toestand.ronde = nieuweRonde;
  if (toestand.ronde === null) {
    verwijderRonde();
  } else {
    bewaarRonde(toestand.ronde);
  }
  toonRonde();
}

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

knopPauze.addEventListener("click", () => {
  const nu = Date.now();
  vervangRonde(isGepauzeerd(toestand.ronde) ? hervatRonde(toestand.ronde, nu) : pauzeerRonde(toestand.ronde, nu));
});

knopFinish.addEventListener("click", () => {
  if (confirm("Ronde stoppen?")) {
    vervangRonde(stopRonde(toestand.ronde, Date.now()));
  }
});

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

// --- Geschiedenis ---

// Ook tijdens een ronde: de tijd loopt gewoon door
function openGeschiedenis() {
  toonGeschiedenis();
  toonScherm("geschiedenis");
  // Pas nu het scherm zichtbaar is: de staven groeien vanaf de onderkant
  grafiek.classList.add("groeit");
}

// --- Planning ---

// De invoer van de planning lezen. Meteen bewaren, zodat morgen en
// overmorgen van het eerste gebruik niet verschuiven als de pagina later
// herlaadt.
toestand.planningInvoer = haalPlanningOp(datumVan(Date.now()));
bewaarPlanning(toestand.planningInvoer);
startPlanning();

// Ook tijdens een ronde: de tijd loopt gewoon door. Na het herladen toont
// de app altijd de tab "Ronde".
function openPlanning() {
  zetTempoVeld();
  veldDeadline.value = toestand.planningInvoer.deadline;
  toonPlanning();
  toonScherm("planning");
}

// De bewaarde invoer terugzetten voor er iets getoond wordt
const invoer = haalInvoerOp();
for (const [naam, veld] of Object.entries(velden)) {
  veld.value = invoer[naam];
}

toonAlles();
toonRonde();

// --- Twee tabbladen ---

// Een ander tabblad bewaarde iets: alles opnieuw lezen en tonen, zonder de
// pagina te herladen. Deze functie leest alleen en bewaart nooit iets,
// anders blijven twee tabbladen elkaar oproepen.
function vernieuwUitOpslag() {
  toestand.straten = haalStratenOp();
  toestand.geschiedenis = haalGeschiedenisOp();
  toestand.ronde = haalRondeOp();
  toestand.planningInvoer = haalPlanningOp(datumVan(Date.now()));

  // Loopt er geen ronde meer, dan stopt de teller. Ook op Planning en
  // Geschiedenis kan hij nog lopen: zonder ronde gaf hij dan een fout.
  if (toestand.ronde === null || toestand.ronde.finish !== null) {
    clearInterval(tellerInterval);
    tellerInterval = null;
  }

  // "Voeg eerst een straat toe" bij Start klopt niet meer
  if (toestand.straten.length > 0) {
    startMelding.textContent = "";
  }

  // De lijsten opnieuw tekenen. De formulieren blijven zoals ze zijn.
  toonAlles();

  // De tab blijft dezelfde, alleen de inhoud wordt nieuw
  const tab = tabVan(openScherm);
  if (tab === "ronde") {
    // Een open straatformulier blijft open, ook als er nu een ronde is.
    // Na Bewaar of Annuleer gaat de app naar die ronde.
    if (formulier.hidden || toestand.ronde === null) {
      toonRonde();
    }
  } else if (tab === "planning") {
    // Een veld waarin de gebruiker typt, houdt zijn tekst
    if (document.activeElement !== veldTempo) {
      zetTempoVeld();
    }
    if (document.activeElement !== veldDeadline) {
      veldDeadline.value = toestand.planningInvoer.deadline;
    }
    toonPlanning();
  } else {
    toonGeschiedenis();
  }

  // De vier velden van Resultaat. Typt de gebruiker in Resultaat, dan houdt
  // dat veld zijn tekst.
  const bewaardeInvoer = haalInvoerOp();
  for (const [naam, veld] of Object.entries(velden)) {
    const typtHier = veld === document.activeElement && openScherm === "resultaat";
    if (!typtHier) {
      veld.value = bewaardeInvoer[naam];
    }
  }
  // Alleen in Resultaat: daar is er zeker een gestopte ronde
  if (openScherm === "resultaat") {
    toonKosten();
  }
}

bijWijzigingInAnderTabblad(vernieuwUitOpslag);
