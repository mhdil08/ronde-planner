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
  haalInvoerOp,
  bewaarGeschiedenis,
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
import {
  maakGeschiedenisRonde,
  berekenUitkomst,
  berekenTempo,
  voegToe,
  verwijder,
  nieuwsteEerst,
  toonDatum,
  maakGrafiek
} from "./geschiedenis.js";
import {
  datumVan,
  toonDag,
  voegDagToe,
  wijzigDag,
  verwijderDag,
  kiesTempo,
  gemisteNamen,
  maakPlanning,
  toonMinuten,
  tekstSamenvatting
} from "./planning.js";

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
const titelGeschiedenis = document.getElementById("titel-geschiedenis");
const tempo = document.getElementById("tempo");
const lijstGeschiedenis = document.getElementById("lijst-geschiedenis");
const grafiek = document.getElementById("grafiek");
const lijstStaven = document.getElementById("staven");
const gemiddeldeLijn = document.getElementById("gemiddelde-lijn");
const navigatie = document.getElementById("navigatie");
const navKnoppen = navigatie.querySelectorAll(".nav-knop");
const inhoud = document.getElementById("inhoud");
const planningSamenvatting = document.getElementById("planning-samenvatting");
const veldTempo = document.getElementById("veld-tempo");
const bronTempo = document.getElementById("bron-tempo");
const meldingTempo = document.getElementById("melding-tempo");
const veldDeadline = document.getElementById("veld-deadline");
const lijstDagen = document.getElementById("lijst-dagen");
const knopDagToevoegen = document.getElementById("knop-dag-toevoegen");
const dagFormulier = document.getElementById("dag-formulier");
const dagFormulierTitel = document.getElementById("dag-formulier-titel");
const dagFoutmelding = document.getElementById("dag-foutmelding");
const veldDagDatum = document.getElementById("veld-dag-datum");
const veldDagUren = document.getElementById("veld-dag-uren");
const knopDagAnnuleer = document.getElementById("knop-dag-annuleer");
const vakPastNiet = document.getElementById("vak-past-niet");
const lijstPastNiet = document.getElementById("lijst-past-niet");
const opslagMelding = document.getElementById("opslag-melding");

// De vier velden van Resultaat, met dezelfde namen als in de opslag
const velden = {
  kilometers: document.getElementById("kilometers"),
  verbruik: document.getElementById("verbruik"),
  prijsPerLiter: document.getElementById("prijs-per-liter"),
  verdiendBedrag: document.getElementById("verdiend-bedrag")
};

const FOUT_GETAL = "Vul een getal van 0 of meer in";
const FOUT_WERKTIJD = "Nog geen werktijd gemeten";
const GEEN_TEMPO = "Nog geen tempo: er is nog geen ronde van minstens 5 minuten.";
const FOUT_OPSLAG = "Je gegevens worden niet bewaard in deze browser.";
const FOUT_STRAAT_WEG = "Deze straat is verwijderd in een ander tabblad.";
const FOUT_DAG_WEG = "Deze dag is verwijderd in een ander tabblad.";

// Lukt lezen of bewaren niet, dan werkt de app verder in het geheugen.
// De melding verschijnt hoogstens één keer en blijft tot de pagina herlaadt.
// Vóór het eerste lezen, zodat ook een fout bij het laden gemeld wordt.
bijOpslagFout(() => {
  if (opslagMelding.textContent === "") {
    opslagMelding.textContent = FOUT_OPSLAG;
  }
});

let straten = haalStratenOp();

// De bewaarde rondes. Zie geschiedenis.js voor de vorm.
let geschiedenis = haalGeschiedenisOp();

// null = geen ronde bezig. Zie ronde.js voor de vorm van een ronde.
let ronde = haalRondeOp();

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
    vervangStraten(verwijderStraat(straten, straat.id).straten);
    if (teWijzigenId === straat.id) {
      sluitFormulier();
    }
  }
}

formulier.addEventListener("submit", (gebeurtenis) => {
  gebeurtenis.preventDefault();
  // Een ander tabblad verwijderde de straat: het formulier blijft open
  if (teWijzigenId !== null && !straten.some((straat) => straat.id === teWijzigenId)) {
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
    ? voegStraatToe(straten, gegevens)
    : wijzigStraat(straten, teWijzigenId, gegevens);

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
  if (ronde !== null && openScherm === "voorbereiden") {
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
  tellerTijd.textContent = toonTijd(werktijdTotNu(ronde, Date.now()));
}

// Het percentage met regel 1, of null zonder huizen
function huidigPercentage() {
  return berekenPercentage(gedaneHuizen(ronde, straten), totaalHuizen(straten));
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
  toonPercentageOnderweg();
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
    // Voor het scherm zichtbaar wordt: dan rijdt de wagen niet vanaf 0
    toonPercentageOnderweg();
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
  // Een ander tabblad startte al een ronde: die tonen, geen tweede beginnen
  if (ronde !== null) {
    toonRonde();
    return;
  }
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

// Nieuwe ronde: de ronde eerst in de geschiedenis bewaren, dan wissen en de
// vinkjes leeg opnieuw tekenen. Alleen de kilometers worden leeg, de andere
// velden blijven staan. Zonder gestopte ronde (bv. een dubbele klik) wordt
// er niets bewaard.
knopNieuweRonde.addEventListener("click", () => {
  if (ronde !== null && ronde.finish !== null) {
    vervangGeschiedenis(voegToe(geschiedenis, maakGeschiedenisRonde(ronde, straten, leesInvoer())));
  }
  velden.kilometers.value = "";
  bewaarInvoer(leesInvoer());
  vervangRonde(null);
  toonLijstOnderweg();
});

// --- Geschiedenis ---

// Nieuwe lijst bewaren. Het scherm wordt getekend als het opent.
function vervangGeschiedenis(nieuweGeschiedenis) {
  geschiedenis = nieuweGeschiedenis;
  bewaarGeschiedenis(geschiedenis);
}

// Een rij met een label links en een waarde rechts, zoals in Resultaat
function maakRij(label, waarde) {
  const rij = maakElement("div", "rij");
  rij.append(maakElement("dt", null, label), maakElement("dd", null, waarde));
  return rij;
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
// app.js zet alleen de hoogte in procent, de CSS doet de rest. Een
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
  const gegevens = maakGrafiek(geschiedenis);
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
function toonGeschiedenis() {
  const huizenPerUur = berekenTempo(geschiedenis);
  tempo.textContent = huizenPerUur === null
    ? GEEN_TEMPO
    : `Gemiddeld tempo: ${tekstHuizen(huizenPerUur)} per uur`;
  toonGrafiek();

  if (geschiedenis.length === 0) {
    lijstGeschiedenis.replaceChildren(maakElement("li", "lege-lijst", "Nog geen rondes bewaard"));
    return;
  }
  lijstGeschiedenis.replaceChildren(...nieuwsteEerst(geschiedenis).map(maakRondeKaart));
}

function vraagRondeVerwijderen(item) {
  if (confirm(`Ronde van ${toonDatum(item.datum)} verwijderen?`)) {
    vervangGeschiedenis(verwijder(geschiedenis, item.id));
    toonGeschiedenis();
    // De knop is weg: de focus naar de titel van het scherm
    titelGeschiedenis.focus();
  }
}

// Ook tijdens een ronde: de tijd loopt gewoon door
function openGeschiedenis() {
  toonGeschiedenis();
  toonScherm("geschiedenis");
  // Pas nu het scherm zichtbaar is: de staven groeien vanaf de onderkant
  grafiek.classList.add("groeit");
}

// --- Planning ---

// Wat de gebruiker invult: { dagen, deadline, tempo }. Zie planning.js
// voor de vorm van een dag. Meteen bewaren, zodat morgen en overmorgen
// van het eerste gebruik niet verschuiven als de pagina later herlaadt.
let planningInvoer = haalPlanningOp(datumVan(Date.now()));
bewaarPlanning(planningInvoer);

// null = een nieuwe dag toevoegen, een getal = die dag wijzigen
let teWijzigenDagId = null;

// Geeft bv. "2,5 uur"
function tekstUren(uren) {
  return `${String(uren).replace(".", ",")} uur`;
}

// Nieuwe invoer bewaren en de planning opnieuw berekenen
function vervangPlanningInvoer(wijziging) {
  planningInvoer = { ...planningInvoer, ...wijziging };
  bewaarPlanning(planningInvoer);
  toonPlanning();
}

// Zet het tempo in het veld: het zelf ingevulde, anders dat uit de
// geschiedenis. Dat laatste wordt niet bewaard als eigen tempo.
function zetTempoVeld() {
  const uitGeschiedenis = berekenTempo(geschiedenis);
  veldTempo.value = planningInvoer.tempo !== ""
    ? planningInvoer.tempo
    : uitGeschiedenis === null ? "" : String(uitGeschiedenis);
}

// Een straat in de planning, met "Vorige keer gemist" als dat zo is
function maakPlanStraat(straat) {
  const rij = maakElement("li", "straat");
  rij.append(maakStraatInfo(straat));
  if (straat.gemist) {
    rij.append(maakElement("span", "label-gemist", "Vorige keer gemist"));
  }
  rij.append(maakElement("span", "straat-huizen", tekstHuizen(straat.huizen)));
  return rij;
}

// Eén dag: datum en uren, dan de reden als hij niet meetelt, of de
// straten, het aantal huizen en de geschatte tijd. Zonder planning (een
// fout bovenaan) alleen datum, uren en reden.
function maakDagKaart(dag, metPlanning) {
  const datum = toonDag(dag.datum);

  const kop = maakElement("div", "ronde-kop");
  kop.append(maakElement("span", "ronde-datum", datum), maakElement("span", null, tekstUren(dag.uren)));

  const kaart = maakElement("li", "ronde-kaart");
  kaart.append(kop);

  if (dag.reden !== null) {
    kaart.append(maakElement("p", "dag-reden", dag.reden));
  } else if (metPlanning) {
    if (dag.straten.length > 0) {
      const lijst = maakElement("ul", "straten");
      lijst.append(...dag.straten.map(maakPlanStraat));
      kaart.append(lijst);
    }
    const gegevens = maakElement("dl", "resultaten");
    gegevens.append(
      maakRij("Huizen", tekstHuizen(dag.huizen)),
      maakRij("Geschatte tijd", toonMinuten(dag.minuten))
    );
    kaart.append(gegevens);
  }

  const knopWijzig = maakElement("button", "knop knop-klein", "Wijzig");
  knopWijzig.type = "button";
  // Er staan meerdere knoppen: zeg bij welke dag deze hoort
  knopWijzig.setAttribute("aria-label", `Wijzig dag van ${datum}`);
  knopWijzig.addEventListener("click", () => openDagFormulier(dag));

  const knopVerwijder = maakElement("button", "knop knop-klein knop-verwijder", "Verwijder");
  knopVerwijder.type = "button";
  knopVerwijder.setAttribute("aria-label", `Verwijder dag van ${datum}`);
  knopVerwijder.addEventListener("click", () => vraagDagVerwijderen(dag));

  const knoppen = maakElement("div", "knoppen-rij");
  knoppen.append(knopWijzig, knopVerwijder);
  kaart.append(knoppen);
  return kaart;
}

// Berekent de planning opnieuw en toont ze. De planning zelf wordt niet
// bewaard. Vandaag wordt telkens opnieuw bepaald: de pagina kan over
// middernacht open blijven.
function toonPlanning() {
  const keuze = kiesTempo(planningInvoer.tempo, berekenTempo(geschiedenis));
  bronTempo.textContent = keuze.bron ?? "";
  meldingTempo.textContent = keuze.fout ?? "";

  const planning = maakPlanning({
    straten,
    dagen: planningInvoer.dagen,
    deadline: planningInvoer.deadline,
    tempo: keuze.tempo,
    gemist: gemisteNamen(geschiedenis),
    vandaag: datumVan(Date.now())
  });

  planningSamenvatting.textContent = tekstSamenvatting(planning);
  const metPlanning = planning.fout === null;
  lijstDagen.replaceChildren(...planning.dagen.map((dag) => maakDagKaart(dag, metPlanning)));
  lijstPastNiet.replaceChildren(...planning.pastNiet.map(maakPlanStraat));
  vakPastNiet.hidden = planning.pastNiet.length === 0;
}

// Zonder dag: leeg formulier om toe te voegen. Met dag: wijzigen.
function openDagFormulier(dag) {
  if (dag) {
    teWijzigenDagId = dag.id;
    dagFormulierTitel.textContent = "Dag wijzigen";
    veldDagDatum.value = dag.datum;
    veldDagUren.value = String(dag.uren);
  } else {
    teWijzigenDagId = null;
    dagFormulierTitel.textContent = "Dag toevoegen";
    dagFormulier.reset();
  }
  dagFoutmelding.textContent = "";
  dagFormulier.hidden = false;
  veldDagDatum.focus();
}

function sluitDagFormulier() {
  dagFormulier.hidden = true;
  dagFormulier.reset();
  dagFoutmelding.textContent = "";
  teWijzigenDagId = null;
}

function vraagDagVerwijderen(dag) {
  if (confirm(`Dag van ${toonDag(dag.datum)} verwijderen?`)) {
    if (teWijzigenDagId === dag.id) {
      sluitDagFormulier();
    }
    vervangPlanningInvoer({ dagen: verwijderDag(planningInvoer.dagen, dag.id).dagen });
    // De knop is weg: de focus naar een vaste plaats op het scherm
    knopDagToevoegen.focus();
  }
}

dagFormulier.addEventListener("submit", (gebeurtenis) => {
  gebeurtenis.preventDefault();
  // Een ander tabblad verwijderde de dag: het formulier blijft open
  if (teWijzigenDagId !== null && !planningInvoer.dagen.some((dag) => dag.id === teWijzigenDagId)) {
    dagFoutmelding.textContent = FOUT_DAG_WEG;
    return;
  }
  const gegevens = {
    datum: veldDagDatum.value,
    // Een leeg veld wordt NaN, zodat de controle het weigert
    uren: veldDagUren.value === "" ? NaN : Number(veldDagUren.value)
  };
  const resultaat = teWijzigenDagId === null
    ? voegDagToe(planningInvoer.dagen, gegevens)
    : wijzigDag(planningInvoer.dagen, teWijzigenDagId, gegevens);

  if (resultaat.fout !== null) {
    dagFoutmelding.textContent = resultaat.fout;
    return;
  }
  sluitDagFormulier();
  vervangPlanningInvoer({ dagen: resultaat.dagen });
  knopDagToevoegen.focus();
});

knopDagToevoegen.addEventListener("click", () => openDagFormulier(null));
knopDagAnnuleer.addEventListener("click", sluitDagFormulier);

// Elke toets in het tempo is een zelf ingevuld tempo. Een leeg veld
// betekent: het tempo uit de geschiedenis.
veldTempo.addEventListener("input", () => {
  vervangPlanningInvoer({ tempo: veldTempo.value });
});

// Het veld verlaten terwijl het leeg is: het tempo uit de geschiedenis
// weer tonen
veldTempo.addEventListener("change", () => {
  if (veldTempo.value === "") {
    zetTempoVeld();
  }
});

veldDeadline.addEventListener("input", () => {
  vervangPlanningInvoer({ deadline: veldDeadline.value });
});

// Ook tijdens een ronde: de tijd loopt gewoon door. Na het herladen toont
// de app altijd de tab "Ronde".
function openPlanning() {
  zetTempoVeld();
  veldDeadline.value = planningInvoer.deadline;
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
  straten = haalStratenOp();
  geschiedenis = haalGeschiedenisOp();
  ronde = haalRondeOp();
  planningInvoer = haalPlanningOp(datumVan(Date.now()));

  // Loopt er geen ronde meer, dan stopt de teller. Ook op Planning en
  // Geschiedenis kan hij nog lopen: zonder ronde gaf hij dan een fout.
  if (ronde === null || ronde.finish !== null) {
    clearInterval(tellerInterval);
    tellerInterval = null;
  }

  // "Voeg eerst een straat toe" bij Start klopt niet meer
  if (straten.length > 0) {
    startMelding.textContent = "";
  }

  // De lijsten opnieuw tekenen. De formulieren blijven zoals ze zijn.
  toonAlles();

  // De tab blijft dezelfde, alleen de inhoud wordt nieuw
  const tab = tabVan(openScherm);
  if (tab === "ronde") {
    // Een open straatformulier blijft open, ook als er nu een ronde is.
    // Na Bewaar of Annuleer gaat de app naar die ronde.
    if (formulier.hidden || ronde === null) {
      toonRonde();
    }
  } else if (tab === "planning") {
    // Een veld waarin de gebruiker typt, houdt zijn tekst
    if (document.activeElement !== veldTempo) {
      zetTempoVeld();
    }
    if (document.activeElement !== veldDeadline) {
      veldDeadline.value = planningInvoer.deadline;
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
