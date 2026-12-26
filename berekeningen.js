// Regel 1: hoeveel procent van de ronde is gedaan?
export function berekenPercentage(gedaan, totaal) {
  if (totaal === 0) {
    return null;
  }
    // Eerst maal 100, dan pas delen: zo blijven de getallen langer geheel
  return Math.floor(gedaan * 100 / totaal);
}