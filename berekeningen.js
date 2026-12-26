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