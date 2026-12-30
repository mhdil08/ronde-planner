// Het scherm Planning: de dagen, het formulier om een dag toe te voegen of
// te wijzigen, het tempo, de deadline en de planning zelf.
// Gebruikt gegevens.js, gedeeld.js, opslag.js, geschiedenis.js en planning.js.
import { toestand } from "./gegevens.js";
import { maakElement, maakStraatInfo, maakRij, tekstHuizen } from "./gedeeld.js";
import { bewaarPlanning } from "./opslag.js";
import { berekenTempo } from "./geschiedenis.js";
import {
  datumVan,
  toonDag,
  voegDagToe,
  wijzigDag,
  verwijderDag,
  kiesTempo,
  gemisteNamen,
  maakPlanning,
  toonMinuten,
  tekstSamenvatting
} from "./planning.js";

const planningSamenvatting = document.getElementById("planning-samenvatting");
export const veldTempo = document.getElementById("veld-tempo");
const bronTempo = document.getElementById("bron-tempo");
const meldingTempo = document.getElementById("melding-tempo");
export const veldDeadline = document.getElementById("veld-deadline");
const lijstDagen = document.getElementById("lijst-dagen");
const knopDagToevoegen = document.getElementById("knop-dag-toevoegen");
const dagFormulier = document.getElementById("dag-formulier");
const dagFormulierTitel = document.getElementById("dag-formulier-titel");
const dagFoutmelding = document.getElementById("dag-foutmelding");
const veldDagDatum = document.getElementById("veld-dag-datum");
const veldDagUren = document.getElementById("veld-dag-uren");
const knopDagAnnuleer = document.getElementById("knop-dag-annuleer");
const vakPastNiet = document.getElementById("vak-past-niet");
const lijstPastNiet = document.getElementById("lijst-past-niet");

const FOUT_DAG_WEG = "Deze dag is verwijderd in een ander tabblad.";

// null = een nieuwe dag toevoegen, een getal = die dag wijzigen
let teWijzigenDagId = null;

// Geeft bv. "2,5 uur"
function tekstUren(uren) {
  return `${String(uren).replace(".", ",")} uur`;
}

// Nieuwe invoer bewaren en de planning opnieuw berekenen
function vervangPlanningInvoer(wijziging) {
  toestand.planningInvoer = { ...toestand.planningInvoer, ...wijziging };
  bewaarPlanning(toestand.planningInvoer);
  toonPlanning();
}

// Zet het tempo in het veld: het zelf ingevulde, anders dat uit de
// geschiedenis. Dat laatste wordt niet bewaard als eigen tempo.
export function zetTempoVeld() {
  const uitGeschiedenis = berekenTempo(toestand.geschiedenis);
  veldTempo.value = toestand.planningInvoer.tempo !== ""
    ? toestand.planningInvoer.tempo
    : uitGeschiedenis === null ? "" : String(uitGeschiedenis);
}

// Een straat in de planning, met "Vorige keer gemist" als dat zo is
function maakPlanStraat(straat) {
  const rij = maakElement("li", "straat");
  rij.append(maakStraatInfo(straat));
  if (straat.gemist) {
    rij.append(maakElement("span", "label-gemist", "Vorige keer gemist"));
  }
  rij.append(maakElement("span", "straat-huizen", tekstHuizen(straat.huizen)));
  return rij;
}

// Eén dag: datum en uren, dan de reden als hij niet meetelt, of de
// straten, het aantal huizen en de geschatte tijd. Zonder planning (een
// fout bovenaan) alleen datum, uren en reden.
function maakDagKaart(dag, metPlanning) {
  const datum = toonDag(dag.datum);

  const kop = maakElement("div", "ronde-kop");
  kop.append(maakElement("span", "ronde-datum", datum), maakElement("span", null, tekstUren(dag.uren)));

  const kaart = maakElement("li", "ronde-kaart");
  kaart.append(kop);

  if (dag.reden !== null) {
    kaart.append(maakElement("p", "dag-reden", dag.reden));
  } else if (metPlanning) {
    if (dag.straten.length > 0) {
      const lijst = maakElement("ul", "straten");
      lijst.append(...dag.straten.map(maakPlanStraat));
      kaart.append(lijst);
    }
    const gegevens = maakElement("dl", "resultaten");
    gegevens.append(
      maakRij("Huizen", tekstHuizen(dag.huizen)),
      maakRij("Geschatte tijd", toonMinuten(dag.minuten))
    );
    kaart.append(gegevens);
  }

  const knopWijzig = maakElement("button", "knop knop-klein", "Wijzig");
  knopWijzig.type = "button";
  // Er staan meerdere knoppen: zeg bij welke dag deze hoort
  knopWijzig.setAttribute("aria-label", `Wijzig dag van ${datum}`);
  knopWijzig.addEventListener("click", () => openDagFormulier(dag));

  const knopVerwijder = maakElement("button", "knop knop-klein knop-verwijder", "Verwijder");
  knopVerwijder.type = "button";
  knopVerwijder.setAttribute("aria-label", `Verwijder dag van ${datum}`);
  knopVerwijder.addEventListener("click", () => vraagDagVerwijderen(dag));

  const knoppen = maakElement("div", "knoppen-rij");
  knoppen.append(knopWijzig, knopVerwijder);
  kaart.append(knoppen);
  return kaart;
}

// Berekent de planning opnieuw en toont ze. De planning zelf wordt niet
// bewaard. Vandaag wordt telkens opnieuw bepaald: de pagina kan over
// middernacht open blijven.
export function toonPlanning() {
  const keuze = kiesTempo(toestand.planningInvoer.tempo, berekenTempo(toestand.geschiedenis));
  bronTempo.textContent = keuze.bron ?? "";
  meldingTempo.textContent = keuze.fout ?? "";

  const planning = maakPlanning({
    straten: toestand.straten,
    dagen: toestand.planningInvoer.dagen,
    deadline: toestand.planningInvoer.deadline,
    tempo: keuze.tempo,
    gemist: gemisteNamen(toestand.geschiedenis),
    vandaag: datumVan(Date.now())
  });

  planningSamenvatting.textContent = tekstSamenvatting(planning);
  const metPlanning = planning.fout === null;
  lijstDagen.replaceChildren(...planning.dagen.map((dag) => maakDagKaart(dag, metPlanning)));
  lijstPastNiet.replaceChildren(...planning.pastNiet.map(maakPlanStraat));
  vakPastNiet.hidden = planning.pastNiet.length === 0;
}

// Zonder dag: leeg formulier om toe te voegen. Met dag: wijzigen.
function openDagFormulier(dag) {
  if (dag) {
    teWijzigenDagId = dag.id;
    dagFormulierTitel.textContent = "Dag wijzigen";
    veldDagDatum.value = dag.datum;
    veldDagUren.value = String(dag.uren);
  } else {
    teWijzigenDagId = null;
    dagFormulierTitel.textContent = "Dag toevoegen";
    dagFormulier.reset();
  }
  dagFoutmelding.textContent = "";
  dagFormulier.hidden = false;
  veldDagDatum.focus();
}

export function sluitDagFormulier() {
  dagFormulier.hidden = true;
  dagFormulier.reset();
  dagFoutmelding.textContent = "";
  teWijzigenDagId = null;
}

function vraagDagVerwijderen(dag) {
  if (confirm(`Dag van ${toonDag(dag.datum)} verwijderen?`)) {
    if (teWijzigenDagId === dag.id) {
      sluitDagFormulier();
    }
    vervangPlanningInvoer({ dagen: verwijderDag(toestand.planningInvoer.dagen, dag.id).dagen });
    // De knop is weg: de focus naar een vaste plaats op het scherm
    knopDagToevoegen.focus();
  }
}

// De knoppen en velden van Planning laten werken. app.js roept dit op
// bij de start.
export function startPlanning() {
  dagFormulier.addEventListener("submit", (gebeurtenis) => {
    gebeurtenis.preventDefault();
    // Een ander tabblad verwijderde de dag: het formulier blijft open
    if (teWijzigenDagId !== null && !toestand.planningInvoer.dagen.some((dag) => dag.id === teWijzigenDagId)) {
      dagFoutmelding.textContent = FOUT_DAG_WEG;
      return;
    }
    const gegevens = {
      datum: veldDagDatum.value,
      // Een leeg veld wordt NaN, zodat de controle het weigert
      uren: veldDagUren.value === "" ? NaN : Number(veldDagUren.value)
    };
    const resultaat = teWijzigenDagId === null
      ? voegDagToe(toestand.planningInvoer.dagen, gegevens)
      : wijzigDag(toestand.planningInvoer.dagen, teWijzigenDagId, gegevens);

    if (resultaat.fout !== null) {
      dagFoutmelding.textContent = resultaat.fout;
      return;
    }
    sluitDagFormulier();
    vervangPlanningInvoer({ dagen: resultaat.dagen });
    knopDagToevoegen.focus();
  });

  knopDagToevoegen.addEventListener("click", () => openDagFormulier(null));
  knopDagAnnuleer.addEventListener("click", sluitDagFormulier);

  // Elke toets in het tempo is een zelf ingevuld tempo. Een leeg veld
  // betekent: het tempo uit de geschiedenis.
  veldTempo.addEventListener("input", () => {
    vervangPlanningInvoer({ tempo: veldTempo.value });
  });

  // Het veld verlaten terwijl het leeg is: het tempo uit de geschiedenis
  // weer tonen
  veldTempo.addEventListener("change", () => {
    if (veldTempo.value === "") {
      zetTempoVeld();
    }
  });

  veldDeadline.addEventListener("input", () => {
    vervangPlanningInvoer({ deadline: veldDeadline.value });
  });
}
