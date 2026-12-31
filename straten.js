// Logica voor de straten van de ronde. Geen scherm en geen opslag hier,
// zodat Node deze functies kan testen.
// Een straat ziet er zo uit: { id, naam, gemeente, huizen }

export const FOUT_NAAM = "Vul de naam van de straat in";
export const FOUT_GEMEENTE = "Vul de gemeente in";
export const FOUT_HUIZEN = "Vul een geheel aantal huizen van 1 of meer in";
export const FOUT_NAAM_TE_LANG = "De naam van de straat heeft hoogstens 100 tekens";
export const FOUT_GEMEENTE_TE_LANG = "De gemeente heeft hoogstens 100 tekens";
export const FOUT_TE_VEEL_HUIZEN = "Een straat heeft hoogstens 10000 huizen";

// De grenzen, zie docs/specificatie.md
const MAX_TEKENS = 100;
const MAX_HUIZEN = 10000;

// De vier straten die de app toont bij het eerste gebruik
export function voorbeeldStraten() {
  return [
    { id: 1, naam: "Kerkstraat", gemeente: "Voorbeeldgemeente", huizen: 120 },
    { id: 2, naam: "Molenweg", gemeente: "Voorbeeldgemeente", huizen: 200 },
    { id: 3, naam: "Lindelaan", gemeente: "Voorbeeldgemeente", huizen: 220 },
    { id: 4, naam: "Parkstraat", gemeente: "Voorbeeldgemeente", huizen: 60 }
  ];
}

// Geeft een foutmelding terug, of null als alles klopt.
// Spaties vooraan en achteraan tellen niet mee.
export function controleerStraat(naam, gemeente, huizen) {
  const naamTekst = String(naam ?? "").trim();
  if (naamTekst === "") {
    return FOUT_NAAM;
  }
  if (naamTekst.length > MAX_TEKENS) {
    return FOUT_NAAM_TE_LANG;
  }
  const gemeenteTekst = String(gemeente ?? "").trim();
  if (gemeenteTekst === "") {
    return FOUT_GEMEENTE;
  }
  if (gemeenteTekst.length > MAX_TEKENS) {
    return FOUT_GEMEENTE_TE_LANG;
  }
  if (!Number.isInteger(huizen) || huizen < 1) {
    return FOUT_HUIZEN;
  }
  if (huizen > MAX_HUIZEN) {
    return FOUT_TE_VEEL_HUIZEN;
  }
  return null;
}

// Voegt een straat toe. Geeft { straten, fout } terug.
// Bij een fout blijft de lijst ongewijzigd.
export function voegStraatToe(straten, gegevens) {
  const fout = controleerStraat(gegevens.naam, gegevens.gemeente, gegevens.huizen);
  if (fout !== null) {
    return { straten, fout };
  }
  const nieuweStraat = {
    id: volgendId(straten),
    naam: gegevens.naam.trim(),
    gemeente: gegevens.gemeente.trim(),
    huizen: gegevens.huizen
  };
  return { straten: [...straten, nieuweStraat], fout: null };
}

// Wijzigt de straat met dit id. Geeft { straten, fout } terug.
// Bestaat het id niet, dan blijft de lijst zoals ze was.
export function wijzigStraat(straten, id, gegevens) {
  const fout = controleerStraat(gegevens.naam, gegevens.gemeente, gegevens.huizen);
  if (fout !== null) {
    return { straten, fout };
  }
  const nieuweLijst = straten.map((straat) => {
    if (straat.id !== id) {
      return straat;
    }
    return {
      id: straat.id,
      naam: gegevens.naam.trim(),
      gemeente: gegevens.gemeente.trim(),
      huizen: gegevens.huizen
    };
  });
  return { straten: nieuweLijst, fout: null };
}

// Verwijdert de straat met dit id. Geeft { straten, fout } terug.
export function verwijderStraat(straten, id) {
  return { straten: straten.filter((straat) => straat.id !== id), fout: null };
}

// Telt alle huizen van de ronde op. Een lege lijst geeft 0.
export function totaalHuizen(straten) {
  return straten.reduce((som, straat) => som + straat.huizen, 0);
}

// Een nieuw id is één meer dan het hoogste id in de lijst
function volgendId(straten) {
  return straten.reduce((hoogste, straat) => Math.max(hoogste, straat.id), 0) + 1;
}
