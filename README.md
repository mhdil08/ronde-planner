# Ronde Planner

Ronde Planner helpt bezorgers om hun ronde met de auto of bestelwagen
te plannen. Je geeft de straten van je ronde in. De app verdeelt ze over
de dagen waarop je tijd hebt. Met start, pauze en finish meet je je echte
werktijd. Daarna zie je hoeveel procent van je ronde klaar is, welke
straten je miste en hoeveel je per uur verdient na aftrek van de benzine.

**Online: https://mhdil08.github.io/ronde-planner/**

## Voor wie?

Voor zelfstandige bezorgers van reclamefolders en pakjes.

## Waarom?

Ik werk zelf als bezorger en doe een ronde van ongeveer 600 huizen.
Met deze app wil ik mijn ronde beter plannen en geen straten vergeten.

## Het sterke punt: de planning

Een bezorger weet vooraf niet of al zijn straten voor de deadline lukken.
De planning berekent dat:

- ze leert je tempo in huizen per uur uit je vorige rondes;
- ze telt alleen dagen tussen vandaag en de deadline;
- ze plaatst eerst de straten die je vorige keer miste, dan de grootste;
- ze zegt welke straten niet passen.

Waarom de grootste straten eerst gaan, staat in
[beslissing 004](docs/beslissingen/004-grootste-straten-eerst.md).

## Starten

Je hebt Visual Studio Code nodig met de extensie Live Server.

1. Haal het project op:
   `git clone https://github.com/mhdil08/ronde-planner.git`
2. Open de map `ronde-planner` in Visual Studio Code.
3. Open `index.html` en klik rechtsonder op "Go Live".

De app opent in je browser. Ze gebruikt JavaScript-modules: dubbelklikken
op `index.html` werkt daarom niet. Er is niets te installeren.

## Testen

Je hebt Node.js nodig. De tests zijn uitgevoerd met versie 22 en 26.

```
npm test
```

Dit voert alle bestanden uit die eindigen op `.test.js`. Ze testen de
regels en het bewaren, niet de schermen. De schermen zijn in de browser
getest.

## Kaart van het project

### Start en schermen

| Bestand | Taak | Gebruikt |
|---|---|---|
| index.html | de structuur van alle schermen | style.css, app.js |
| style.css | kleuren, indeling en animaties | – |
| app.js | start de app: gegevens lezen, schermen starten, eerste scherm tonen | opslag.js, planning.js, gegevens.js, navigatie.js, straat-zoeken.js, scherm-mijn-ronde.js, scherm-onderweg.js, scherm-resultaat.js, scherm-planning.js |
| navigatie.js | welk scherm open is, en alles opnieuw tonen na een wijziging in een ander tabblad | gegevens.js, opslag.js, planning.js, ronde.js en de vijf bestanden scherm-*.js |
| scherm-mijn-ronde.js | overzicht, lijst met straten, straatformulier, knop Start | gegevens.js, gedeeld.js, opslag.js, straten.js, ronde.js, scherm-onderweg.js, straat-zoeken.js |
| straat-zoeken.js | suggesties in het straatformulier | gedeeld.js, zoeken.js |
| scherm-onderweg.js | vinkjes, de ronde weg, teller, Pauze en Finish; bewaart ook de ronde (`vervangRonde`), ook voor Mijn ronde en Resultaat | gegevens.js, gedeeld.js, opslag.js, straten.js, berekeningen.js, ronde.js |
| scherm-resultaat.js | gemiste straten, kosten, knop Nieuwe ronde | gegevens.js, gedeeld.js, opslag.js, berekeningen.js, ronde.js, geschiedenis.js, scherm-geschiedenis.js, scherm-onderweg.js |
| scherm-geschiedenis.js | gemiddeld tempo, grafiek, bewaarde rondes | gegevens.js, gedeeld.js, opslag.js, berekeningen.js, ronde.js, geschiedenis.js |
| scherm-planning.js | dagen, tempo, deadline en de planning tonen | gegevens.js, gedeeld.js, opslag.js, geschiedenis.js, planning.js |
| gedeeld.js | kleine functies voor meerdere schermen | berekeningen.js |
| gegevens.js | de gegevens van de app in het geheugen (`toestand`) | – |

### Regels en bewaren, zonder scherm

| Bestand | Taak | Gebruikt | Test |
|---|---|---|---|
| berekeningen.js | percentage, benzinekost, netto winst, per uur | – | berekeningen.test.js |
| straten.js | straten controleren, toevoegen, wijzigen, verwijderen | – | straten.test.js |
| ronde.js | werktijd meten en straten aanvinken | berekeningen.js, straten.js | ronde.test.js |
| geschiedenis.js | oude rondes, gemiddeld tempo, gegevens van de grafiek | berekeningen.js, ronde.js, straten.js | geschiedenis.test.js |
| planning.js | straten verdelen over de dagen | geschiedenis.js | planning.test.js |
| zoeken.js | vragen aan Digitaal Vlaanderen | – | zoeken.test.js |
| opslag.js | bewaren in localStorage, kapotte gegevens opvangen | straten.js, geschiedenis.js, planning.js | opslag.test.js |

### Andere bestanden

| Bestand | Taak |
|---|---|
| docs/specificatie.md | alle regels, met voorbeelden en edge cases |
| docs/beslissingen/ | waarom ik iets koos, één bestand per beslissing |
| AGENTS.md | afspraken voor een agent |
| CLAUDE.md | laat Claude Code AGENTS.md lezen |
| .claude/skills/controle-voor-commit/ | mijn skill: controle voor elke commit |
| package.json | het commando `npm test` |
| LICENSE | MIT-licentie voor mijn code |

## Bronnen

De app gebruikt geen libraries, geen afbeeldingen en geen webfonts. De
bestelwagen is getekend met SVG.

Bron: Digitaal Vlaanderen. Bij "Straat toevoegen" stelt de app straten en
het aantal huizen voor met twee gratis diensten, zonder API key:

- suggesties voor straat en gemeente:
  https://geo.api.vlaanderen.be/geolocation/v4/Suggestion
- aantal adressen in een straat (busnummers tellen mee):
  https://api.basisregisters.vlaanderen.be/v2/adressen/totaal-aantal

Licentie van het adressenregister:
[Modellicentie Gratis Hergebruik](https://www.vlaanderen.be/digitaal-vlaanderen/onze-diensten-en-platformen/open-data/voorwaarden-voor-het-hergebruik-van-overheidsinformatie/modellicentie-gratis-hergebruik),
met bronvermelding.

Het aantal is alleen een voorstel. Zonder internet werkt de app gewoon
verder en vul je het aantal huizen zelf in.

## Privacy

Alles blijft in je eigen browser (localStorage), behalve wat nodig is om
straten te zoeken. Naar Digitaal Vlaanderen gaan alleen:

- de tekst in het zoekveld, voor de suggesties;
- de straat en de gemeente van de suggestie die je kiest, om het aantal
  adressen op te vragen.

De voorbeelden in de app zijn verzonnen.

## AI-gebruik

Dit project is gemaakt met agents. Ik koos het idee, de features en de
beslissingen, voerde de commits uit en testte de app zelf.

- **Claude Code in Visual Studio Code, model Claude Opus 5.5**: de code,
  de tests, de specificatie van de latere features, een review van de code
  en het opsplitsen van app.js.
- **Claude app, model Claude Opus 5.6**: plannen nakijken, de meeste
  prompts, de teksten van de beslissingen en deze README, de skill,
  een proef met gps die later verwijderd is, een simulatie voor
  beslissing 004 en tests in de browser.

Bij elke commit staat wat de agent deed en wat gecontroleerd is.
