# Specificatie

## Regel 1: percentage gedaan

percentage = gedane huizen / totaal aantal huizen * 100

| Gedaan | Totaal | Resultaat |
|---|---|---|
| 300 | 600 | 50 % |
| 0 | 600 | 0 % |
| 600 | 600 | 100 % |
| 599 | 600 | 99 % |
| 0 | 0 | melding: "Voeg eerst een straat toe" |

Afronden: altijd naar beneden met Math.floor. 100 % verschijnt alleen
als alle huizen gedaan zijn.

Waarom een melding bij 0 huizen:

Omdat zonder straten is er nog geen ronde, dus een percentage is niet logisch. In JavaScript geeft 0 / 0 ook NaN.

