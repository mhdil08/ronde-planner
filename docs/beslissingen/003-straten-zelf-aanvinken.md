# 003: Straten zelf aanvinken in plaats van met gps

## Situatie

De app moet weten welke straten klaar zijn, om het percentage en de
gemiste straten te tonen. Mijn eerste idee was dat de app dat automatisch
doet met de locatie.

## Opties

| Criterium | Zelf aanvinken | Automatisch met gps |
|---|---|---|
| Weet of de folders echt in de bus zitten | ja, de bezorger bevestigt het | nee, alleen waar de gsm was |
| Werkt met een vergrendelde gsm | niet nodig | nee, een webpagina stopt dan met meten |
| Werkt zonder toestemming voor locatie | ja | nee |
| Persoonlijke gegevens | geen locatie | ja, de locatie van de bezorger |
| Werk voor de bezorger | één tik per straat | geen |

## Beslissing

Zelf aanvinken. Dat is betrouwbaar en werkt voor iedereen, ook voor wie
zijn locatie niet wil delen.

## Gevolgen

- De bezorger moet zelf aan het aanvinken denken.
- Vinkt hij een straat te vroeg aan, dan klopt het percentage niet. Hij
  kan het vinkje wel weer uitzetten.
- Gps kan later nog een optie worden, voor een kaart en een voorstel van
  de kilometers. Wie weigert, vult alles zelf in.