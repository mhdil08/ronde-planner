# AGENTS.md

## Project

Ronde Planner is een web app voor bezorgers. Ze verdeelt straten over de
dagen tot een deadline, meet de werktijd en berekent het percentage
gedaan, de benzinekost en de verdienste per uur.

## Waar staat wat

- README.md: doel, starten, testen en de kaart van alle bestanden
- docs/specificatie.md: de regels, met voorbeelden en edge cases
- docs/beslissingen/: waarom iets zo gekozen is
- scherm-*.js, navigatie.js, straat-zoeken.js: het scherm
- berekeningen.js, straten.js, ronde.js, geschiedenis.js, planning.js,
  zoeken.js: de regels, zonder scherm
- opslag.js: bewaren in localStorage

## Commando's

- `npm test`: alle tests. Voer dit uit na elke wijziging.
- De app openen: `index.html` met de extensie Live Server.

## Afspraken

- Gebruik alleen HTML, CSS en JavaScript, zonder framework of library.
- Schrijf namen, comments en documentatie in het Nederlands.
- Eén taak per bestand. Een regel komt nooit in een bestand van het scherm,
  maar in een eigen bestand met een test.
- De verwachte waarden in een test komen uit docs/specificatie.md.
- Een fout oplossen: schrijf eerst een test die faalt.
- Schermen importeren navigatie.js niet. app.js geeft de functies mee.
- Reken met tijd in hele milliseconden of minuten, niet met kommagetallen
  in uren. Anders wordt 100 soms 99.
- Toon tekst van de gebruiker met textContent, nooit met innerHTML.
- Kleuren staan alleen als variabele in :root van style.css.
- Test het scherm ook op 320px breed.
- Volg docs/specificatie.md en pas ze mee aan. Is iets niet duidelijk,
  vraag het eerst.
- Maak eerst een kort plan bij een nieuwe feature.

## Niet doen

- Geen echte namen, adressen of klantgegevens.
- Geen wachtwoorden of API keys.
- Geen code toevoegen die niet gevraagd is.
- Geen test aanpassen om hem te laten slagen.
- Zelf geen git add, commit of push uitvoeren.
