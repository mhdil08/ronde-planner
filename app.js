// Start de app: de opslagmelding klaarzetten, de gegevens lezen, elk scherm
// zijn knoppen laten werken en het eerste scherm tonen.
// Tekst van de gebruiker komt altijd via textContent op het scherm.
// Gebruikt opslag.js, planning.js, gegevens.js, navigatie.js,
// straat-zoeken.js, scherm-mijn-ronde.js, scherm-onderweg.js,
// scherm-resultaat.js en scherm-planning.js.
import {
  haalStratenOp,
  haalRondeOp,
  haalInvoerOp,
  haalGeschiedenisOp,
  bewaarPlanning,
  haalPlanningOp,
  bijOpslagFout,
  bijWijzigingInAnderTabblad
} from "./opslag.js";
import { datumVan } from "./planning.js";
import { toestand } from "./gegevens.js";
import {
  toonRonde,
  toonRondeVanAnderTabblad,
  vernieuwUitOpslag,
  startNavigatie
} from "./navigatie.js";
import { toonAlles, startMijnRonde } from "./scherm-mijn-ronde.js";
import { startStraatZoeken } from "./straat-zoeken.js";
import { startOnderweg } from "./scherm-onderweg.js";
import { velden, startResultaat } from "./scherm-resultaat.js";
import { startPlanning } from "./scherm-planning.js";

const opslagMelding = document.getElementById("opslag-melding");

const FOUT_OPSLAG = "Je gegevens worden niet bewaard in deze browser.";

// Lukt lezen of bewaren niet, dan werkt de app verder in het geheugen.
// De melding verschijnt hoogstens één keer en blijft tot de pagina herlaadt.
// Vóór het eerste lezen, zodat ook een fout bij het laden gemeld wordt.
bijOpslagFout(() => {
  if (opslagMelding.textContent === "") {
    opslagMelding.textContent = FOUT_OPSLAG;
  }
});

// De gegevens lezen. Zie gegevens.js voor wat ze betekenen.
toestand.straten = haalStratenOp();
toestand.geschiedenis = haalGeschiedenisOp();
toestand.ronde = haalRondeOp();

// De knoppen en velden laten werken. De schermen krijgen de functies van
// de navigatie die ze nodig hebben, zo importeren ze navigatie.js niet.
startMijnRonde({ toonRonde, toonRondeVanAnderTabblad });
startStraatZoeken();
startNavigatie();
startResultaat();
startOnderweg(toonRonde);

// De invoer van de planning lezen. Meteen bewaren, zodat morgen en
// overmorgen van het eerste gebruik niet verschuiven als de pagina later
// herlaadt.
toestand.planningInvoer = haalPlanningOp(datumVan(Date.now()));
bewaarPlanning(toestand.planningInvoer);
startPlanning();

// De bewaarde invoer terugzetten voor er iets getoond wordt
const invoer = haalInvoerOp();
for (const [naam, veld] of Object.entries(velden)) {
  veld.value = invoer[naam];
}

// Het eerste scherm: na het herladen altijd de tab "Ronde"
toonAlles();
toonRonde();

// Een ander tabblad bewaarde iets: alles opnieuw lezen en tonen
bijWijzigingInAnderTabblad(vernieuwUitOpslag);
