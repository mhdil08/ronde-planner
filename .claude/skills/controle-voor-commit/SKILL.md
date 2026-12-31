---
name: controle-voor-commit
description: Controleert de wijzigingen in Ronde Planner voor een commit. Gebruik deze skill als de gebruiker vraagt om te controleren voor een commit, of vraagt of iets klaar is om te committen.
---

# Controle voor een commit

Controleer alleen. Verander geen bestanden, en voer zelf nooit git add,
git commit of git push uit: dat doet de gebruiker.

## Stappen

1. Voer `git status --short` uit. Noem elk gewijzigd en elk nieuw bestand,
   ook die waar de gebruiker niet aan dacht.
2. Lees `git diff` en de inhoud van nieuwe bestanden. Horen alle
   wijzigingen bij één onderwerp? Zo niet, stel meerdere commits voor.
3. Voer `npm test` uit. Noteer hoeveel tests slagen en falen.
4. Loop deze lijst af:
   - Geen wachtwoord, API key, echte naam of echt adres.
   - Geen `innerHTML`, wel `textContent`.
   - Geen berekening van een regel in een bestand van het scherm (app.js,
     navigatie.js, straat-zoeken.js, scherm-*.js): die hoort in een eigen
     bestand met tests.
   - Een nieuwe of gewijzigde regel heeft een test, met de twee kanten van
     elke grens.
   - Gedrag dat veranderde, staat ook zo in docs/specificatie.md.
   - Geen `console.log`, geen code die niet meer gebruikt wordt.
   - Kleuren staan alleen als variabele in `:root`.

## Antwoord

Geef in het Nederlands, kort:

1. Een tabel: punt, in orde of niet, en waar (bestand en regel).
2. Wat de gebruiker zelf nog moet testen in de browser.
3. Alleen als alles in orde is: de commando's, elk op een eigen regel.
   - `git add` met elk bestand bij naam, nooit `git add .`
   - `git commit` met drie keer `-m`: wat er veranderde, waarom, en een
     regel "AI:" met wat de agent deed en wat gecontroleerd is.
   - `git push`

Schrijf in de regel "AI:" alleen controles die echt gebeurd zijn. Weet je
niet of de gebruiker iets zelf testte, vraag het.