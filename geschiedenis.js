// Logica voor de geschiedenis van gestopte rondes. Geen scherm en geen
// opslag hier, zodat Node deze functies kan testen.
// Een ronde in de geschiedenis bewaart alleen de basisgegevens:
// { id, datum, werktijd, gedaneHuizen, totaalHuizen, gemist,
//   kilometers, verbruik, prijsPerLiter, loon }
// - id en datum: het tijdstip van de start, in milliseconden
// - werktijd: in uren
// - gemist: de namen van de gemiste straten, zodat een oude ronde niet
//   verandert als de gebruiker later een straat verwijdert
// - kilometers, verbruik, prijsPerLiter en loon: een getal, of null als het
//   veld leeg of negatief was
// Een voorbeeldronde heeft daarnaast voorbeeld: true.
// Percentage, netto winst en per uur worden niet bewaard, maar telkens
// opnieuw berekend met berekeningen.js.
import {
  berekenPercentage,
  berekenBenzinekost,
  berekenNettoWinst,
  berekenPerUur
} from "./berekeningen.js";
import { werktijdTotNu, gedaneHuizen, gemisteStraten } from "./ronde.js";
import { totaalHuizen } from "./straten.js";

const MS_PER_UUR = 3600000;

// Een ronde met minder werktijd telt niet mee voor het tempo: 5 minuten,
// in milliseconden. Precies 5 minuten telt wel mee.
export const MINIMALE_WERKTIJD = 5 * 60 * 1000;

// Maakt van een gestopte ronde een ronde voor de geschiedenis.
// invoer is de tekst van de vier velden van Resultaat, bv. { kilometers: "20", ... }
export function maakGeschiedenisRonde(ronde, straten, invoer) {
  return {
    id: ronde.start,
    datum: ronde.start,
    werktijd: werktijdTotNu(ronde, ronde.finish),
    gedaneHuizen: gedaneHuizen(ronde, straten),
    totaalHuizen: totaalHuizen(straten),
    gemist: gemisteStraten(ronde, straten).map((straat) => straat.naam),
    kilometers: leesGetal(invoer.kilometers),
    verbruik: leesGetal(invoer.verbruik),
    prijsPerLiter: leesGetal(invoer.prijsPerLiter),
    loon: leesGetal(invoer.verdiendBedrag)
  };
}

// Tekst van een veld als getal: leeg, geen getal of negatief wordt null
function leesGetal(tekst) {
  if (typeof tekst !== "string" || tekst.trim() === "") {
    return null;
  }
  const getal = Number(tekst);
  return Number.isFinite(getal) && getal >= 0 ? getal : null;
}

// Rekent percentage, netto winst en per uur opnieuw uit met regels 1 tot 4.
// null betekent: niet te berekenen.
export function berekenUitkomst(item) {
  const benzinekost = berekenBenzinekost(item.kilometers, item.verbruik, item.prijsPerLiter);
  const nettoWinst = berekenNettoWinst(item.loon, benzinekost);
  return {
    percentage: berekenPercentage(item.gedaneHuizen, item.totaalHuizen),
    nettoWinst,
    perUur: berekenPerUur(nettoWinst, item.werktijd)
  };
}

// Gemiddeld tempo in huizen per uur, naar beneden afgerond:
// alle gedane huizen samen, gedeeld door alle werktijd samen.
// Alleen rondes van minstens 5 minuten tellen mee, met hun huizen. Anders
// geeft bv. 600 huizen in 7 seconden 308571 huizen per uur.
// Eerst naar hele milliseconden, anders geeft 110 huizen / 1,1 uur
// 99,99999999999999 in plaats van 100. Geen ronde die meetelt: null.
export function berekenTempo(geschiedenis) {
  const tellen = geschiedenis.filter(
    (item) => Math.round(item.werktijd * MS_PER_UUR) >= MINIMALE_WERKTIJD
  );
  const huizen = tellen.reduce((som, item) => som + item.gedaneHuizen, 0);
  const uren = tellen.reduce((som, item) => som + item.werktijd, 0);
  const milliseconden = Math.round(uren * MS_PER_UUR);
  if (milliseconden <= 0) {
    return null;
  }
  return Math.floor(huizen * MS_PER_UUR / milliseconden);
}

// Voegt een eigen ronde toe. De voorbeeldrondes verdwijnen dan, zodat ze
// het tempo niet vervalsen.
export function voegToe(geschiedenis, item) {
  return [item, ...geschiedenis.filter((oud) => oud.voorbeeld !== true)];
}

// Geeft een nieuwe lijst zonder de ronde met dit id
export function verwijder(geschiedenis, id) {
  return geschiedenis.filter((item) => item.id !== id);
}

// Geeft een nieuwe lijst met de nieuwste ronde eerst
export function nieuwsteEerst(geschiedenis) {
  return [...geschiedenis].sort((a, b) => b.datum - a.datum);
}

// Toont de dag van een tijdstip, bv. "18/12/2026"
export function toonDatum(tijdstip) {
  const datum = new Date(tijdstip);
  const dag = String(datum.getDate()).padStart(2, "0");
  const maand = String(datum.getMonth() + 1).padStart(2, "0");
  return `${dag}/${maand}/${datum.getFullYear()}`;
}

// Toont de dag kort, zonder jaar, bv. "18/12". Voor de grafiek.
export function toonKorteDatum(tijdstip) {
  return toonDatum(tijdstip).slice(0, 5);
}

// Zoveel rondes staan hoogstens in de grafiek "Huizen per uur"
export const MAX_STAVEN = 8;

// Gegevens voor de grafiek "Huizen per uur":
// { staven: [{ id, datum, tempo, hoogte }], gemiddelde: { tempo, hoogte } }
// - Een staaf per ronde van minstens 5 minuten: de laatste 8, de oudste eerst.
// - tempo: berekenTempo van die ene ronde.
// - Het gemiddelde is dat van alle rondes, ook die niet in de grafiek staan.
// - hoogte: een percentage met 1 cijfer na de komma. Het hoogste getal van
//   de staven en het gemiddelde samen is 100. Is dat 0, dan is alles 0.
// Geen enkele ronde van minstens 5 minuten: null, dan komt er geen grafiek.
export function maakGrafiek(geschiedenis) {
  const rondes = geschiedenis
    .map((item) => ({ item, tempo: berekenTempo([item]) }))
    .filter((ronde) => ronde.tempo !== null)
    .sort((a, b) => a.item.datum - b.item.datum)
    .slice(-MAX_STAVEN);
  if (rondes.length === 0) {
    return null;
  }

  const gemiddelde = berekenTempo(geschiedenis);
  const hoogste = Math.max(gemiddelde, ...rondes.map((ronde) => ronde.tempo));
  const hoogte = (tempo) => (hoogste === 0 ? 0 : Math.round(tempo * 1000 / hoogste) / 10);

  return {
    staven: rondes.map(({ item, tempo }) => ({
      id: item.id,
      datum: toonKorteDatum(item.datum),
      tempo,
      hoogte: hoogte(tempo)
    })),
    gemiddelde: { tempo: gemiddelde, hoogte: hoogte(gemiddelde) }
  };
}

// De drie verzonnen rondes bij het eerste gebruik, met de voorbeeldstraten
// (samen 600 huizen). Samen: 1540 huizen in 12 uur, dus 128 huizen per uur.
export function voorbeeldGeschiedenis() {
  return [
    voorbeeldRonde(new Date(2026, 11, 22, 9, 0).getTime(), {
      werktijd: 5, gedaneHuizen: 540, gemist: ["Parkstraat"],
      kilometers: 25, verbruik: 6, prijsPerLiter: 1.8, loon: null
    }),
    voorbeeldRonde(new Date(2026, 11, 20, 9, 0).getTime(), {
      werktijd: 3, gedaneHuizen: 400, gemist: ["Molenweg"],
      kilometers: 15, verbruik: 6, prijsPerLiter: 1.8, loon: 60
    }),
    voorbeeldRonde(new Date(2026, 11, 18, 9, 0).getTime(), {
      werktijd: 4, gedaneHuizen: 600, gemist: [],
      kilometers: 20, verbruik: 6, prijsPerLiter: 1.8, loon: 80
    })
  ];
}

function voorbeeldRonde(start, gegevens) {
  return { id: start, datum: start, totaalHuizen: 600, ...gegevens, voorbeeld: true };
}
