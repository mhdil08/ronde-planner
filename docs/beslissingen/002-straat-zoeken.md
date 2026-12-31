# 002: Straten zoeken met Digitaal Vlaanderen

## Situatie

De gebruiker moet straten en het aantal huizen ingeven. Alles zelf
opzoeken en typen kost veel tijd.

## Opties

| Criterium | Alles zelf typen | Nominatim (OpenStreetMap) | Digitaal Vlaanderen |
|---|---|---|---|
| Suggesties tijdens het typen | nee | niet toegestaan | ja |
| Geeft het aantal adressen | nee | nee | ja |
| Gratis, zonder API key | ja | ja | ja |
| Werkt zonder internet | ja | nee | nee |
| Werkt buiten Vlaanderen | ja | ja | niet voor het aantal |

## Beslissing

Digitaal Vlaanderen, omdat alleen deze dienst suggesties én het aantal
adressen geeft. Zelf typen blijft altijd mogelijk.

## Gevolgen

- Busnummers tellen mee. Het aantal is dus een voorstel dat de gebruiker
  kan aanpassen.
- Zonder internet, of als de dienst stopt, typt de gebruiker alles zelf.
- De tekst in het zoekveld gaat naar Digitaal Vlaanderen. Kiest de
  gebruiker een suggestie, dan gaan ook die straat en gemeente ernaartoe,
  om het aantal adressen op te vragen.
- De app wacht 300 ms na de laatste toets, om de dienst niet te belasten.