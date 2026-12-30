// Straat zoeken bij Digitaal Vlaanderen in het straatformulier: suggesties
// onder het veld "Naam", kiezen met de muis of de pijltjes, en het aantal
// adressen als voorstel voor het aantal huizen.
// Gebruikt gedeeld.js en zoeken.js.
import { maakElement, maakStraatInfo } from "./gedeeld.js";
import { maakZoeker, haalAantalAdressen, BRON } from "./zoeken.js";

export const veldNaam = document.getElementById("veld-naam");
export const veldGemeente = document.getElementById("veld-gemeente");
export const veldHuizen = document.getElementById("veld-huizen");
const suggestiesVak = document.getElementById("suggesties-vak");
const lijstSuggesties = document.getElementById("suggesties");
const bronSuggesties = document.getElementById("bron-suggesties");
const hintHuizen = document.getElementById("hint-huizen");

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
export function stopZoeken() {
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

// Het zoeken laten werken. app.js roept dit op bij de start.
export function startStraatZoeken() {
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
}
