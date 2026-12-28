# 004: Grootste straten eerst in de planning

## Situatie

De planning verdeelt straten over dagen met weinig tijd. De volgorde
waarin de app de straten plaatst, bepaalt hoeveel er passen.

## Opties

Vergeleken met een simulatie van 20 000 verzonnen rondes.

| Criterium | Volgorde van de lijst | Grootste eerst |
|---|---|---|
| Huizen die passen | 85,2 % | 90,5 % |
| Makkelijk uit te leggen | ja | ja |
| Volgt de rijvolgorde | ja, als de lijst zo staat | nee |

Voorbeeld: straten van 120, 200, 220 en 60 huizen, dagen van 2 en 3 uur,
tempo 128. In de volgorde van de lijst passen 380 huizen, met de grootste
eerst alle 600.

## Beslissing

Grootste eerst: grote straten passen het moeilijkst, kleine straten vullen
daarna de lege plaatsen. Straten die de vorige keer gemist zijn, gaan nog
voor, want die huizen wachten al het langst.

## Gevolgen

- Het is niet altijd de beste verdeling: in 4 % van de simulaties was de
  volgorde van de lijst beter.
- Door de voorrang voor gemiste straten past er soms een grote straat niet.
- De app houdt geen rekening met de afstand tussen straten.