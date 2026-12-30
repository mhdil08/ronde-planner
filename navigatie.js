// De navigatie: welk scherm open is, de knoppen "Ronde", "Planning" en
// "Geschiedenis", het scherm kiezen uit de ronde (toonRonde) met de teller,
// en alles opnieuw tonen als een ander tabblad iets bewaarde.
// Gebruikt gegevens.js, opslag.js, planning.js, ronde.js en alle schermen:
// scherm-mijn-ronde.js, scherm-onderweg.js, scherm-resultaat.js,
// scherm-planning.js en scherm-geschiedenis.js.
import { toestand } from "./gegevens.js";
import {
  haalStratenOp,
  haalRondeOp,
  haalInvoerOp,
  haalGeschiedenisOp,
  haalPlanningOp
} from "./opslag.js";
import { datumVan } from "./planning.js";
import { isGepauzeerd, werktijdTotNu, toonTijd } from "./ronde.js";
import { formulier, startMelding, toonAlles, sluitFormulier } from "./scherm-mijn-ronde.js";
import {
  knopPauze,
  toonTeller,
  tekstPercentage,
  toonPercentageOnderweg
} from "./scherm-onderweg.js";
import {
  resultaatPercentage,
  resultaatWerktijd,
  velden,
  toonGemisteStraten,
  toonKosten
} from "./scherm-resultaat.js";
import {
  veldTempo,
  veldDeadline,
  toonPlanning,
  zetTempoVeld,
  sluitDagFormulier
} from "./scherm-planning.js";
import { grafiek, toonGeschiedenis } from "./scherm-geschiedenis.js";

const schermen = document.querySelectorAll(".scherm");
const navigatie = document.getElementById("navigatie");
const navKnoppen = navigatie.querySelectorAll(".nav-knop");
const inhoud = document.getElementById("inhoud");

// De interval ververst alleen het scherm, hij telt zelf geen tijd op
let tellerInterval = null;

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

// Kiest het scherm uit de ronde: geen ronde, lopende ronde of gestopte ronde
export function toonRonde() {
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

// Startte een ander tabblad een ronde terwijl dit formulier open was, dan
// nu pas naar Onderweg: zo ging de getypte tekst niet verloren
export function toonRondeVanAnderTabblad() {
  if (toestand.ronde !== null && openScherm === "voorbereiden") {
    toonRonde();
  }
}

// Ook tijdens een ronde: de tijd loopt gewoon door
function openGeschiedenis() {
  toonGeschiedenis();
  toonScherm("geschiedenis");
  // Pas nu het scherm zichtbaar is: de staven groeien vanaf de onderkant
  grafiek.classList.add("groeit");
}

// Ook tijdens een ronde: de tijd loopt gewoon door. Na het herladen toont
// de app altijd de tab "Ronde".
function openPlanning() {
  zetTempoVeld();
  veldDeadline.value = toestand.planningInvoer.deadline;
  toonPlanning();
  toonScherm("planning");
}

// Een ander tabblad bewaarde iets: alles opnieuw lezen en tonen, zonder de
// pagina te herladen. Deze functie leest alleen en bewaart nooit iets,
// anders blijven twee tabbladen elkaar oproepen.
export function vernieuwUitOpslag() {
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

// De knoppen van de navigatie laten werken. app.js roept dit op bij de
// start.
export function startNavigatie() {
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
}
