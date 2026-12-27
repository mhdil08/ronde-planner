// Straten zoeken en het aantal adressen ophalen bij Digitaal Vlaanderen.
// Gratis diensten, zonder API key. Geen scherm hier: fetch komt binnen als
// parameter, zodat de tests zonder internet werken met een namaak-fetch.

export const BRON = "Bron: Digitaal Vlaanderen";
export const MIN_LETTERS = 3;
export const WACHTTIJD = 300;

const URL_SUGGESTIES = "https://geo.api.vlaanderen.be/geolocation/v4/Suggestion";
const URL_AANTAL = "https://api.basisregisters.vlaanderen.be/v2/adressen/totaal-aantal";
const AANTAL_SUGGESTIES = 5;

// Maakt van "Straat, Gemeente" een { straat, gemeente }.
// Een gemeente alleen ("Gemeente") of een adres met huisnummer en postcode
// ("Straat 1, 9999 Gemeente") geeft null.
export function leesSuggestie(tekst) {
  if (typeof tekst !== "string") {
    return null;
  }
  const delen = tekst.split(",");
  if (delen.length !== 2) {
    return null;
  }
  const straat = delen[0].trim();
  const gemeente = delen[1].trim();
  if (straat === "" || gemeente === "" || /^\d/.test(gemeente)) {
    return null;
  }
  return { straat, gemeente };
}

// Zoeken heeft pas zin vanaf 3 letters. Spaties tellen niet mee.
export function isLangGenoeg(tekst) {
  return tekst.trim().length >= MIN_LETTERS;
}

// Geeft de straten die bij de tekst passen, als [{ straat, gemeente }].
// Te kort, geen internet, een fout of een raar antwoord: een lege lijst.
export async function zoekStraten(tekst, haal = fetch) {
  if (!isLangGenoeg(tekst)) {
    return [];
  }
  const parameters = new URLSearchParams({ q: tekst.trim(), c: String(AANTAL_SUGGESTIES) });
  try {
    const antwoord = await haal(`${URL_SUGGESTIES}?${parameters}`);
    if (!antwoord.ok) {
      return [];
    }
    const gegevens = await antwoord.json();
    if (!Array.isArray(gegevens?.SuggestionResult)) {
      return [];
    }
    return gegevens.SuggestionResult
      .map(leesSuggestie)
      .filter((suggestie) => suggestie !== null);
  } catch {
    return [];
  }
}

// Geeft het aantal adressen in de straat: een geheel getal van 1 of meer.
// Busnummers tellen mee. 0, geen internet, een fout of een raar antwoord: null.
export async function haalAantalAdressen(straat, gemeente, haal = fetch) {
  const parameters = new URLSearchParams({ gemeentenaam: gemeente, straatnaam: straat });
  try {
    const antwoord = await haal(`${URL_AANTAL}?${parameters}`);
    if (!antwoord.ok) {
      return null;
    }
    const gegevens = await antwoord.json();
    const aantal = gegevens?.aantal;
    return Number.isInteger(aantal) && aantal >= 1 ? aantal : null;
  } catch {
    return null;
  }
}

// Maakt een zoeker voor een invulveld. zoek(tekst) zoekt pas als er
// `wacht` ms geen nieuwe toets kwam. toon(suggesties) krijgt alleen het
// antwoord op de laatste zoekopdracht: een oud antwoord dat later binnenkomt,
// wordt genegeerd. Onder 3 letters krijgt toon meteen een lege lijst.
// stop() annuleert wat nog loopt, bv. als de gebruiker een suggestie kiest.
export function maakZoeker({ toon, haal = fetch, wacht = WACHTTIJD }) {
  let timer = null;
  let laatsteNummer = 0;

  function stop() {
    clearTimeout(timer);
    laatsteNummer += 1;
  }

  function zoek(tekst) {
    stop();
    const nummer = laatsteNummer;
    if (!isLangGenoeg(tekst)) {
      toon([]);
      return;
    }
    timer = setTimeout(async () => {
      const suggesties = await zoekStraten(tekst, haal);
      if (nummer === laatsteNummer) {
        toon(suggesties);
      }
    }, wacht);
  }

  return { zoek, stop };
}
