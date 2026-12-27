# 001: Alles draait in de browser

## Situatie

De app moet straten, werktijd en bedragen bewaren en berekenen.

## Opties

1. Alles in de browser, met localStorage.
2. Een server met een database.

## Beslissing

Alles in de browser. Een back end hoort niet bij deze cursus, de app is
gratis te hosten op GitHub Pages en werkt voor één bezorger.

## Gevolgen

- De gegevens staan maar op één toestel. Straten van mijn laptop staan
  niet op mijn gsm.
- Wie de gegevens van de browser wist, is alles kwijt.
- Een gebruiker kan bedragen en tijden in de browser aanpassen. Voor
  eigen gebruik is dat geen probleem.
- In een echte app voor een bedrijf moeten opslag.js, de controles uit
  straten.js en de regels uit berekeningen.js naar een back end.