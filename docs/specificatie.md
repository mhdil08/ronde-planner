# Specificatie

## Regel 1: percentage gedaan

percentage = gedane huizen * 100 / totaal aantal huizen

| Gedaan | Totaal | Resultaat |
|---|---|---|
| 174 | 600 | 29 % |
| 300 | 600 | 50 % |
| 0 | 600 | 0 % |
| 600 | 600 | 100 % |
| 599 | 600 | 99 % |
| 0 | 0 | melding: "Voeg eerst een straat toe" |

Afronden: altijd naar beneden met Math.floor. 100 % verschijnt alleen
als alle huizen gedaan zijn.

Waarom een melding bij 0 huizen:

Omdat zonder straten is er nog geen ronde, dus een percentage is niet logisch. In JavaScript geeft 0 / 0 ook NaN.



## Regel 2: benzinekost

benzinekost = kilometers / 100 * verbruik * prijs per liter

| Km | Verbruik per 100 km | Prijs per liter | Resultaat |
|---|---|---|---|
| 20 | 6 | 1,80 euro | 2,16 euro |
| 0 | 6 | 1,80 euro | 0,00 euro |
| -5 | 6 | 1,80 euro | melding: "Vul een getal van 0 of meer in" |
| leeg | 6 | 1,80 euro | melding: "Vul een getal van 0 of meer in" |

## Regel 3: netto winst

netto winst = verdiend bedrag - benzinekost

| Verdiend | Benzinekost | Resultaat |
|---|---|---|
| 80 euro | 2,16 euro | 77,84 euro |
| 2 euro | 2,16 euro | -0,16 euro (verlies) |

## Regel 4: verdienste per uur

werktijd = finish - start - pauze
per uur = netto winst / werktijd in uren

| Netto winst | Start | Finish | Pauze | Resultaat |
|---|---|---|---|---|
| 77,84 euro | 9.00 | 14.00 | 1 uur | 19,46 euro per uur |
| 77,84 euro | 9.00 | 9.00 | 0 | melding: "Nog geen werktijd gemeten" |

Bedragen worden pas op het scherm afgerond op 2 cijfers na de komma.



## Straten

Een straat heeft een naam, een gemeente en een aantal huizen.

| Naam | Gemeente | Huizen | Resultaat |
|---|---|---|---|
| Kerkstraat | Voorbeeldgemeente | 120 | straat wordt bewaard |
| leeg of alleen spaties | Voorbeeldgemeente | 120 | melding: "Vul de naam van de straat in" |
| Kerkstraat | leeg of alleen spaties | 120 | melding: "Vul de gemeente in" |
| Kerkstraat | Voorbeeldgemeente | 0, -3, 12,5 of leeg | melding: "Vul een geheel aantal huizen van 1 of meer in" |

Spaties vooraan en achteraan de naam en de gemeente tellen niet mee.

Dezelfde straat mag meer dan één keer in dezelfde gemeente staan.

Bij het eerste gebruik toont de app vier voorbeeldstraten in
Voorbeeldgemeente: Kerkstraat 120, Molenweg 200, Lindelaan 220 en
Parkstraat 60 huizen. Samen zijn dat 600 huizen. Verwijdert de gebruiker
alle straten, dan blijft de lijst leeg.



## Features

### Zeker

- Straten toevoegen, bekijken, wijzigen en verwijderen, met gemeente en
  aantal huizen
- Start, pauze en finish om de werktijd te meten
- Straten aanvinken als ze klaar zijn
- Resultaat: percentage, gemiste straten, benzinekost, netto winst, per uur
- Gegevens blijven bewaard na het herladen van de pagina
- Verbruik, prijs per liter en kilometers zijn altijd aan te passen

### Misschien

- Straat zoeken: de app toont de gemeente en stelt het aantal huizen voor.
  De gebruiker kan dat aantal aanpassen.
- Locatie als optie: kaart met de gereden weg en voorstel van de kilometers.
  Wie weigert, vult alles zelf in.

### Niet

- Een factuur versturen: daarvoor is een server nodig
- De beste route berekenen
- Controleren of een folder echt in de bus zit: dat kan gps niet weten

