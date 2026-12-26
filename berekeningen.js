// Regel 1: hoeveel procent van de ronde is gedaan?
export function berekenPercentage(gedaan, totaal) {
  if (totaal === 0) {
    return null;
  }
  return Math.floor(gedaan / totaal * 100);
}