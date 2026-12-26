// Logica voor het meten van de werktijd. Geen scherm en geen opslag hier,
// zodat Node deze functies kan testen.
// Een ronde ziet er zo uit: { start, pauzes: [{ begin, einde }], finish }
// Alle tijdstippen zijn in milliseconden. Een lopende pauze heeft einde null,
// een lopende ronde heeft finish null.
import { berekenWerktijd } from "./berekeningen.js";

export const FOUT_GEEN_STRATEN = "Voeg eerst een straat toe";

// Start een nieuwe ronde. Geeft { ronde, fout } terug.
// Zonder straten is er geen ronde.
export function startRonde(straten, nu) {
  if (straten.length === 0) {
    return { ronde: null, fout: FOUT_GEEN_STRATEN };
  }
  return { ronde: { start: nu, pauzes: [], finish: null }, fout: null };
}

// Loopt er nu een pauze?
export function isGepauzeerd(ronde) {
  const laatste = ronde.pauzes.at(-1);
  return laatste !== undefined && laatste.einde === null;
}

// Begint een pauze. Na de finish of tijdens een pauze verandert er niets.
export function pauzeerRonde(ronde, nu) {
  if (ronde.finish !== null || isGepauzeerd(ronde)) {
    return ronde;
  }
  return { ...ronde, pauzes: [...ronde.pauzes, { begin: nu, einde: null }] };
}

// Beëindigt de lopende pauze. Zonder pauze verandert er niets.
export function hervatRonde(ronde, nu) {
  if (!isGepauzeerd(ronde)) {
    return ronde;
  }
  return { ...ronde, pauzes: sluitPauze(ronde.pauzes, nu) };
}

// Stopt de ronde. Een lopende pauze stopt mee, zodat ze niet als werktijd telt.
export function stopRonde(ronde, nu) {
  if (ronde.finish !== null) {
    return ronde;
  }
  return { ...ronde, pauzes: sluitPauze(ronde.pauzes, nu), finish: nu };
}

// Werktijd in uren tot nu, of tot de finish als de ronde gestopt is.
// Een negatieve tijd bestaat niet: dan is het 0.
export function werktijdTotNu(ronde, nu) {
  const einde = ronde.finish ?? nu;
  const pauze = ronde.pauzes.reduce(
    (som, p) => som + (p.einde ?? einde) - p.begin,
    0
  );
  return Math.max(0, berekenWerktijd(ronde.start, einde, pauze));
}

// Toont uren als "uu:mm:ss".
// Uren zijn kommagetallen: eerst afronden op hele milliseconden, anders kan
// Math.floor een seconde te laag uitkomen.
export function toonTijd(uren) {
  const milliseconden = Math.round(uren * 3600000);
  const seconden = Math.floor(milliseconden / 1000);
  const uu = Math.floor(seconden / 3600);
  const mm = Math.floor(seconden / 60) % 60;
  const ss = seconden % 60;
  return [uu, mm, ss].map((getal) => String(getal).padStart(2, "0")).join(":");
}

// Geeft de lijst pauzes terug met de lopende pauze gesloten op nu
function sluitPauze(pauzes, nu) {
  return pauzes.map((p) => (p.einde === null ? { ...p, einde: nu } : p));
}
