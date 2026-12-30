// Logica voor de planning: de straten van Mijn ronde verdelen over de dagen
// waarop de bezorger tijd heeft. Geen scherm en geen opslag hier, zodat
// Node deze functies kan testen.
// Een dag ziet er zo uit: { id, datum, uren }
// - datum: een tekst "JJJJ-MM-DD", in de lokale tijd van het toestel
// - uren: een kommagetal, bv. 2.5
// Vandaag komt altijd binnen als parameter, ook als tekst "JJJJ-MM-DD".
// Zo'n tekst kan je gewoon vergelijken: "2026-12-30" < "2027-01-01".
import { nieuwsteEerst } from "./geschiedenis.js";

export const FOUT_DATUM = "Kies een datum";
export const FOUT_UREN = "Vul een aantal uren van meer dan 0 en hoogstens 24 in";
export const FOUT_DUBBELE_DATUM = "Deze datum staat al in de planning";
export const FOUT_TEMPO = "Vul een geheel tempo van 1 of meer in";

export const GEEN_STRATEN = "Voeg eerst een straat toe";
export const GEEN_DAGEN = "Voeg eerst een dag toe";
export const GEEN_DEADLINE = "Kies een deadline";
export const GEEN_TEMPO = "Vul een tempo in";
export const GEEN_GELDIGE_DAG = "Geen dag tussen vandaag en de deadline";

export const REDEN_VOOR_VANDAAG = "Telt niet mee: voor vandaag";
export const REDEN_NA_DEADLINE = "Telt niet mee: na de deadline";

export const BRON_GESCHIEDENIS = "Uit je geschiedenis";
export const BRON_ZELF = "Zelf ingevuld";

// De vorm van een datum: "JJJJ-MM-DD"
export const DATUM_VORM = /^\d{4}-\d{2}-\d{2}$/;

// --- Datums ---

// Zet een tijdstip om naar "JJJJ-MM-DD" in de lokale tijd van het toestel.
// Niet met toISOString: die geeft de datum in UTC, en in België is het
// net na middernacht dan nog de dag ervoor.
export function datumVan(tijdstip) {
  const datum = new Date(tijdstip);
  const maand = String(datum.getMonth() + 1).padStart(2, "0");
  const dag = String(datum.getDate()).padStart(2, "0");
  return `${datum.getFullYear()}-${maand}-${dag}`;
}

// Telt een aantal dagen bij een datum op. Date regelt het einde van een
// maand en een jaar: 31 december plus 1 dag is 1 januari.
export function telDagenOp(datum, aantal) {
  const [jaar, maand, dag] = datum.split("-").map(Number);
  return datumVan(new Date(jaar, maand - 1, dag + aantal).getTime());
}

// Toont een datum zoals in de rest van de app, bv. "30/12/2026"
export function toonDag(datum) {
  const [jaar, maand, dag] = datum.split("-");
  return `${dag}/${maand}/${jaar}`;
}

// Bij het eerste gebruik: morgen en overmorgen, elk 3 uur, met de
// deadline op overmorgen
export function standaardPlanning(vandaag) {
  const morgen = telDagenOp(vandaag, 1);
  const overmorgen = telDagenOp(vandaag, 2);
  return {
    dagen: [
      { id: 1, datum: morgen, uren: 3 },
      { id: 2, datum: overmorgen, uren: 3 }
    ],
    deadline: overmorgen
  };
}

// --- Dagen toevoegen, wijzigen en verwijderen ---

// Geeft een foutmelding terug, of null als alles klopt.
// id is de dag die gewijzigd wordt (die telt niet als dubbel), of null.
export function controleerDag(dagen, gegevens, id) {
  if (typeof gegevens.datum !== "string" || !DATUM_VORM.test(gegevens.datum)) {
    return FOUT_DATUM;
  }
  const uren = gegevens.uren;
  if (!Number.isFinite(uren) || uren <= 0 || uren > 24) {
    return FOUT_UREN;
  }
  if (dagen.some((dag) => dag.id !== id && dag.datum === gegevens.datum)) {
    return FOUT_DUBBELE_DATUM;
  }
  return null;
}

// Voegt een dag toe. Geeft { dagen, fout } terug.
// Bij een fout blijft de lijst ongewijzigd.
export function voegDagToe(dagen, gegevens) {
  const fout = controleerDag(dagen, gegevens, null);
  if (fout !== null) {
    return { dagen, fout };
  }
  const nieuweDag = { id: volgendId(dagen), datum: gegevens.datum, uren: gegevens.uren };
  return { dagen: [...dagen, nieuweDag], fout: null };
}

// Wijzigt de dag met dit id. Geeft { dagen, fout } terug.
export function wijzigDag(dagen, id, gegevens) {
  const fout = controleerDag(dagen, gegevens, id);
  if (fout !== null) {
    return { dagen, fout };
  }
  const nieuweLijst = dagen.map((dag) =>
    dag.id === id ? { id, datum: gegevens.datum, uren: gegevens.uren } : dag
  );
  return { dagen: nieuweLijst, fout: null };
}

// Verwijdert de dag met dit id. Geeft { dagen, fout } terug.
export function verwijderDag(dagen, id) {
  return { dagen: dagen.filter((dag) => dag.id !== id), fout: null };
}

// Een nieuw id is één meer dan het hoogste id in de lijst
function volgendId(dagen) {
  return dagen.reduce((hoogste, dag) => Math.max(hoogste, dag.id), 0) + 1;
}

// --- Tempo ---

// Kiest het tempo voor de planning. eigenTekst is wat de gebruiker zelf
// typte ("" als niets). Een zelf ingevuld tempo wint. Is het veld leeg,
// dan het tempo uit de geschiedenis (berekenTempo), als dat er is en
// niet 0 is. Geeft { tempo, bron, fout }: tempo is null als er geen is.
export function kiesTempo(eigenTekst, geschiedenisTempo) {
  if (typeof eigenTekst === "string" && eigenTekst.trim() !== "") {
    const getal = Number(eigenTekst);
    if (Number.isInteger(getal) && getal >= 1) {
      return { tempo: getal, bron: BRON_ZELF, fout: null };
    }
    return { tempo: null, bron: BRON_ZELF, fout: FOUT_TEMPO };
  }
  if (Number.isFinite(geschiedenisTempo) && geschiedenisTempo > 0) {
    return { tempo: geschiedenisTempo, bron: BRON_GESCHIEDENIS, fout: null };
  }
  return { tempo: null, bron: null, fout: null };
}

// --- De regels van de planning ---

// Regel 1: capaciteit van een dag in huizen, naar beneden afgerond.
// Eerst naar hele minuten, anders geeft 2,3 uur aan 100 per uur 229.
export function berekenCapaciteit(uren, tempo) {
  return Math.floor(Math.round(uren * 60) * tempo / 60);
}

// Regel 2: waarom een dag niet meetelt, of null als hij wel meetelt.
// Vandaag en de deadline zelf tellen mee. Zonder deadline telt alleen
// "voor vandaag".
export function redenNietMee(datum, vandaag, deadline) {
  if (datum < vandaag) {
    return REDEN_VOOR_VANDAAG;
  }
  if (deadline && datum > deadline) {
    return REDEN_NA_DEADLINE;
  }
  return null;
}

// De namen van de straten die in de nieuwste ronde van de geschiedenis
// gemist zijn. Geen geschiedenis: geen namen.
export function gemisteNamen(geschiedenis) {
  if (geschiedenis.length === 0) {
    return [];
  }
  const nieuwste = nieuwsteEerst(geschiedenis)[0];
  return Array.isArray(nieuwste.gemist) ? nieuwste.gemist : [];
}

// Regel 3: eerst de gemiste straten, dan de andere. Binnen elke groep de
// meeste huizen eerst, bij evenveel huizen de volgorde van de lijst.
// De geschiedenis kent alleen namen: twee straten met dezelfde naam
// krijgen dus allebei voorrang. Elke straat krijgt gemist: true of false.
export function sorteerStraten(straten, gemist) {
  return straten
    .map((straat, index) => ({ straat: { ...straat, gemist: gemist.includes(straat.naam) }, index }))
    .sort((a, b) =>
      Number(b.straat.gemist) - Number(a.straat.gemist) ||
      b.straat.huizen - a.straat.huizen ||
      a.index - b.index
    )
    .map((item) => item.straat);
}

// Regel 6: geschatte tijd in minuten, naar boven afgerond
export function berekenMinuten(huizen, tempo) {
  return Math.ceil(huizen * 60 / tempo);
}

// Toont minuten als "1 u 44 min", of onder een uur alleen "44 min"
export function toonMinuten(minuten) {
  if (minuten < 60) {
    return `${minuten} min`;
  }
  return `${Math.floor(minuten / 60)} u ${minuten % 60} min`;
}

// Maakt de planning. Geeft altijd alle dagen terug, op datum, elk met
// de reden als hij niet meetelt (anders null). Kan er geen planning
// gemaakt worden, dan staat in fout een duidelijke tekst en hebben de
// dagen geen straten.
// Resultaat: { fout, dagen: [{ id, datum, uren, reden, straten, huizen,
// minuten }], pastNiet, huizenNietGepast }
export function maakPlanning({ straten, dagen, deadline, tempo, gemist, vandaag }) {
  const opDatum = [...dagen]
    .sort((a, b) => (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : 0))
    .map((dag) => ({
      ...dag,
      reden: redenNietMee(dag.datum, vandaag, deadline),
      straten: [],
      huizen: 0,
      minuten: 0
    }));

  const fout = zoekFout(straten, opDatum, deadline, tempo);
  if (fout !== null) {
    return { fout, dagen: opDatum, pastNiet: [], huizenNietGepast: 0 };
  }

  // Regels 4 en 5: elke straat op de vroegste dag waar ze helemaal past,
  // nooit gesplitst. Past ze nergens, dan bij "Past niet in de planning".
  const tellen = opDatum.filter((dag) => dag.reden === null);
  const over = tellen.map((dag) => berekenCapaciteit(dag.uren, tempo));
  const pastNiet = [];
  for (const straat of sorteerStraten(straten, gemist)) {
    const index = over.findIndex((plaats) => plaats >= straat.huizen);
    if (index === -1) {
      pastNiet.push(straat);
      continue;
    }
    over[index] -= straat.huizen;
    tellen[index].straten.push(straat);
    tellen[index].huizen += straat.huizen;
  }
  for (const dag of tellen) {
    dag.minuten = berekenMinuten(dag.huizen, tempo);
  }

  return {
    fout: null,
    dagen: opDatum,
    pastNiet,
    huizenNietGepast: pastNiet.reduce((som, straat) => som + straat.huizen, 0)
  };
}

// De eerste reden waarom er geen planning kan komen, of null
function zoekFout(straten, dagen, deadline, tempo) {
  if (straten.length === 0) {
    return GEEN_STRATEN;
  }
  if (dagen.length === 0) {
    return GEEN_DAGEN;
  }
  if (!deadline) {
    return GEEN_DEADLINE;
  }
  if (tempo === null) {
    return GEEN_TEMPO;
  }
  if (dagen.every((dag) => dag.reden !== null)) {
    return GEEN_GELDIGE_DAG;
  }
  return null;
}

// De tekst bovenaan: de fout, "Alles past in de planning" of hoeveel
// huizen niet passen
export function tekstSamenvatting(planning) {
  if (planning.fout !== null) {
    return planning.fout;
  }
  const aantal = planning.huizenNietGepast;
  if (aantal === 0) {
    return "Alles past in de planning";
  }
  return aantal === 1
    ? "1 huis past niet in de planning"
    : `${aantal} huizen passen niet in de planning`;
}
