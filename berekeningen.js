// Regel 1: hoeveel procent van de ronde is gedaan?
export function berekenPercentage(gedaan, totaal) {
  if (totaal === 0) {
    return null;
  }
    // Eerst maal 100, dan pas delen: zo blijven de getallen langer geheel
  return Math.floor(gedaan * 100 / totaal);
}


// Regel 2: hoeveel kost de benzine van de ronde?
export function berekenBenzinekost(kilometers, verbruik, prijsPerLiter) {
  if (!isGeldigGetal(kilometers) || !isGeldigGetal(verbruik) || !isGeldigGetal(prijsPerLiter)) {
    return null;
  }
  return kilometers / 100 * verbruik * prijsPerLiter;
}

// Een geldig getal is een echt getal van 0 of meer
function isGeldigGetal(waarde) {
  return Number.isFinite(waarde) && waarde >= 0;
}


// Regel 3: hoeveel blijft er over na de benzine?
export function berekenNettoWinst(verdiendBedrag, benzinekost) {
  if (!isGeldigGetal(verdiendBedrag) || !isGeldigGetal(benzinekost)) {
    return null;
  }
  return verdiendBedrag - benzinekost;
}

// Regel 4: hoeveel uur is er echt gewerkt? Tijden zijn in milliseconden.
export function berekenWerktijd(start, finish, pauze) {
  return (finish - start - pauze) / 3600000;
}

// Regel 4: hoeveel is er per uur verdiend?
export function berekenPerUur(nettoWinst, werktijdInUren) {
  if (nettoWinst === null || werktijdInUren <= 0) {
    return null;
  }
  return nettoWinst / werktijdInUren;
}

// Een ronde met minder werktijd telt niet mee voor het tempo en voor
// "Per uur": 5 minuten, in milliseconden. Precies 5 minuten telt wel mee.
export const MINIMALE_WERKTIJD = 5 * 60 * 1000;

export const FOUT_WERKTIJD = "Nog geen werktijd gemeten";
export const FOUT_TE_KORT = "Te kort: minstens 5 minuten";

// Regel 4: de tekst bij "Per uur", zoals in Resultaat en Geschiedenis.
// Werktijd 0 of korter dan 5 minuten: een melding, ook zonder netto winst.
// Geen netto winst: "–". Anders het bedrag, bv. "€ 19,46".
export function tekstPerUur(nettoWinst, werktijdInUren) {
  if (werktijdInUren <= 0) {
    return FOUT_WERKTIJD;
  }
  if (Math.round(werktijdInUren * 3600000) < MINIMALE_WERKTIJD) {
    return FOUT_TE_KORT;
  }
  const perUur = berekenPerUur(nettoWinst, werktijdInUren);
  return perUur === null ? "–" : toonBedrag(perUur);
}

// Toont een bedrag op het scherm: 2 cijfers na de komma, bv. "€ 77,84" of
// bij verlies "€ -0,16". Een verlies dat afgerond 0 is, wordt "€ 0,00".
export function toonBedrag(bedrag) {
  let tekst = bedrag.toFixed(2);
  if (tekst === "-0.00") {
    tekst = "0.00";
  }
  return `€ ${tekst.replace(".", ",")}`;
}