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
| leeg | 6 | 1,80 euro | – (nog niet ingevuld, geen melding) |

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

| Bedrag | Op het scherm |
|---|---|
| 77,84 | € 77,84 |
| 80 | € 80,00 |
| -0,16 (verlies) | € -0,16 |
| -0,001 (afgerond 0) | € 0,00, niet € -0,00 |



## Werktijd meten

De app bewaart alleen tijdstippen: de start, het begin en het einde van
elke pauze en de finish. Ze telt geen seconden op. De werktijd wordt telkens
opnieuw berekend met regel 4:

werktijd = (finish, of nu als de ronde nog loopt) - start - alle pauzes

Een pauze die nog loopt, telt mee als pauze tot nu.

| Situatie | Resultaat |
|---|---|
| Start zonder straten | melding: "Voeg eerst een straat toe", geen ronde |
| Start 9.00, nu 10.30, geen pauze | 01:30:00 |
| Start 9.00, pauze 10.00 tot 10.30, nu 11.00 | 01:30:00 |
| Start 9.00, pauze sinds 10.00, nu 10.45 | 01:00:00, de teller staat stil |
| Start 9.00, pauze 12.00 tot 13.00, finish 14.00 | 04:00:00 |
| Start 9.00, pauze sinds 13.00, finish 14.00 | 04:00:00, die pauze telt niet als werktijd |
| Start 9.00, nu 8.55 (klok van het toestel verzet) | 00:00:00, een negatieve tijd bestaat niet |

De tijd verschijnt als uu:mm:ss. Uren zijn kommagetallen, dus de app rondt
eerst af op hele milliseconden en pas dan naar beneden op hele seconden.
Zo wordt 115 seconden 00:01:55 en niet 00:01:54.

### Knoppen en schermen

Er is altijd maar één scherm zichtbaar.

- Start: begint de ronde en gaat naar Onderweg.
- Pauze: begint een pauze. Tijdens een pauze heet de knop "Verder".
- Finish: vraagt eerst "Ronde stoppen?". Na ja gaat de app naar Resultaat
  en staat de werktijd daar.
- Nieuwe ronde (in Resultaat): bewaart de ronde eerst in de geschiedenis,
  wist ze dan en gaat terug naar Mijn ronde. De straten blijven bewaard.
- Geschiedenis (op Mijn ronde): opent het scherm Geschiedenis. Daar gaat
  "Terug" weer naar Mijn ronde.

Na het herladen van de pagina:

| Bewaarde ronde | Scherm |
|---|---|
| geen | Mijn ronde |
| loopt nog (ook tijdens een pauze) | Onderweg, de teller loopt gewoon verder |
| gestopt | Resultaat |

Stond Geschiedenis open, dan toont de app na het herladen Mijn ronde.



## Straten aanvinken

In Onderweg vinkt de gebruiker een straat aan als ze klaar is. De ronde
onthoudt de id's van de straten die klaar zijn. Het percentage volgt uit
regel 1:

gedane huizen = som van de huizen van de aangevinkte straten

Na elk vinkje past het percentage in Onderweg zich aan. In Resultaat staan
het percentage en de gemiste straten: elke straat die niet aangevinkt is,
op een eigen regel met naam, gemeente en aantal huizen, bv.
"Molenweg, Voorbeeldgemeente: 200 huizen" of "1 huis" bij één huis.

Voorbeelden met de vier voorbeeldstraten (samen 600 huizen):

| Aangevinkt | Gedane huizen | Percentage | Gemiste straten |
|---|---|---|---|
| niets | 0 | 0 % | Kerkstraat, Molenweg, Lindelaan, Parkstraat |
| Kerkstraat, Molenweg | 320 | 53 % | Lindelaan, Parkstraat |
| Kerkstraat, Lindelaan, Parkstraat | 400 | 66 % | Molenweg |
| alle vier | 600 | 100 % | Geen |

Verder:

- Dezelfde straat twee keer aanvinken telt maar één keer.
- Aanvinken en uitvinken mag ook tijdens een pauze.
- Na de finish veranderen de vinkjes niet meer.
- De vinkjes blijven bewaard na het herladen van de pagina.
- Na "Nieuwe ronde" zijn alle vinkjes weer leeg.
- Een bewaarde ronde van voor de vinkjes heeft nog geen lijst met
  aangevinkte straten. Dat geeft geen fout: dan is nog niets aangevinkt.
- De lijst wordt niet opnieuw getekend bij elk vinkje. Zo blijft wie met
  het toetsenbord werkt op dezelfde plaats.



## Kosten en verdienste

In Resultaat vult de gebruiker vier velden in: gereden kilometers, verbruik
(liter per 100 km), prijs per liter en verdiend bedrag. Bij elke toets
rekent de app opnieuw met regels 2, 3 en 4 en toont ze benzinekost, netto
winst en per uur.

Voorbeelden met een werktijd van 4 uur:

| Km | Verbruik | Prijs per liter | Verdiend | Benzinekost | Netto winst | Per uur |
|---|---|---|---|---|---|---|
| 20 | 6 | 1,80 | 80 | € 2,16 | € 77,84 | € 19,46 |
| 20 | 6 | 1,80 | 2 | € 2,16 | € -0,16 | € -0,04 |
| leeg | 6 | 1,80 | 80 | – | – | – |
| 20 | 6 | 1,80 | leeg | € 2,16 | – | – |
| -5 | 6 | 1,80 | 80 | – | – | – |

- Een veld dat nog leeg is, geeft "–" en geen melding.
- Een negatief getal geeft "Vul een getal van 0 of meer in" onder dat veld.
  Wat ervan afhangt, toont "–".
- Is de werktijd 0, dan toont per uur "Nog geen werktijd gemeten", ook als
  nog niet alle velden ingevuld zijn.
- Per uur verschijnt als bedrag, bv. "€ 19,46", zonder "per uur" erachter:
  dat staat al in het label.
- De vier waarden blijven bewaard na het herladen van de pagina.
- Na "Nieuwe ronde" zijn alleen de kilometers leeg. Verbruik, prijs per
  liter en verdiend bedrag blijven staan.



## Geschiedenis

Klikt de gebruiker in Resultaat op "Nieuwe ronde", dan bewaart de app de
ronde eerst in de geschiedenis. Ze bewaart alleen de basisgegevens:

- datum: de dag van de start
- werktijd
- gedane huizen en totaal huizen
- de namen van de gemiste straten
- kilometers, verbruik, prijs per liter en loon (het verdiende bedrag)

Percentage, netto winst en per uur worden niet bewaard. De app berekent ze
telkens opnieuw met regels 1 tot 4.

Het scherm Geschiedenis toont de rondes, de nieuwste eerst. Per ronde:
datum, werktijd, percentage, netto winst en per uur, en een knop
"Verwijder". Verwijderen vraagt eerst "Ronde van 18/12/2026 verwijderen?".

### Gemiddeld tempo

Bovenaan staat het gemiddelde tempo in huizen per uur:

tempo = alle gedane huizen samen / alle werktijd samen

Afronden: naar beneden op een heel getal. De werktijd wordt eerst afgerond
op hele milliseconden. Anders geeft 110 huizen in 1,1 uur 99,99999999999999
en dus 99 in plaats van 100.

tempo = Math.floor(huizen * 3600000 / Math.round(uren * 3600000))

| Rondes | Resultaat |
|---|---|
| 600 huizen in 4 uur, 400 in 3 uur, 540 in 5 uur | 1540 / 12 = 128,33: "Gemiddeld tempo: 128 huizen per uur" |
| 110 huizen in 1,1 uur | "Gemiddeld tempo: 100 huizen per uur" |
| geen rondes | "Nog geen tempo: er is nog geen ronde met werktijd." |
| rondes met samen 0 werktijd | "Nog geen tempo: er is nog geen ronde met werktijd." |

### Voorbeeldrondes

Bij het eerste gebruik toont de app drie verzonnen rondes met de vier
voorbeeldstraten (600 huizen). Ze hebben het kenmerk voorbeeld: true en
het label "Voorbeeld".

| Datum | Werktijd | Gedaan | Gemist | Km | Verbruik | Prijs per liter | Loon | Percentage | Netto winst | Per uur |
|---|---|---|---|---|---|---|---|---|---|---|
| 22/12/2026 | 05:00:00 | 540 | Parkstraat | 25 | 6 | 1,80 | leeg | 90 % | – | – |
| 20/12/2026 | 03:00:00 | 400 | Molenweg | 15 | 6 | 1,80 | 60 | 66 % | € 58,38 | € 19,46 |
| 18/12/2026 | 04:00:00 | 600 | Geen | 20 | 6 | 1,80 | 80 | 100 % | € 77,84 | € 19,46 |

Samen geeft dat het tempo 128 huizen per uur.

- Bewaart de gebruiker zijn eerste eigen ronde, dan verdwijnen alle
  voorbeeldrondes. Zo vervalsen ze zijn tempo niet.
- Verwijdert de gebruiker alle rondes, dan blijft de lijst leeg, ook na
  het herladen. De voorbeeldrondes komen niet terug.
- Zijn de bewaarde gegevens kapot, dan komen de voorbeeldrondes terug.

### Edge cases

| Situatie | Resultaat |
|---|---|
| Bedragen niet ingevuld | de ronde wordt bewaard, netto winst en per uur tonen "–" |
| Een negatief bedrag | bewaard als niet ingevuld, dus ook "–" |
| Werktijd 0 | per uur: "Nog geen werktijd gemeten", zoals in Resultaat |
| Totaal 0 huizen | percentage: "–" |
| Later een straat verwijderen | een oude ronde verandert niet, de namen van de gemiste straten blijven staan |
| Geen rondes | in de lijst "Nog geen rondes bewaard" |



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



## Straat zoeken

Bron: Digitaal Vlaanderen. Twee gratis diensten, zonder API key:

- Suggestion geeft suggesties, bv. `{"SuggestionResult":["Voorbeeldstraat, Voorbeeldgemeente"]}`
- totaal-aantal geeft het aantal adressen in een straat, bv. `{"aantal":117}`

Terwijl de gebruiker de naam van de straat typt, toont de app maximaal
5 suggesties onder het veld, met "Bron: Digitaal Vlaanderen" eronder.

- Zoeken begint pas vanaf 3 letters (spaties tellen niet mee) en 300 ms
  na de laatste toets.
- Een oud antwoord dat later binnenkomt, overschrijft een nieuwer antwoord
  niet.
- Alleen suggesties met een straat en een gemeente tellen:

| Suggestie van de dienst | Getoond? |
|---|---|
| Voorbeeldstraat, Voorbeeldgemeente | ja |
| Voorbeeldgemeente (alleen een gemeente) | nee |
| Teststraat 1, 9999 Testgemeente (adres met postcode) | nee |

Kiest de gebruiker een suggestie, met een klik of met de pijltjes en Enter:

1. Straat en gemeente worden ingevuld.
2. "Aantal huizen" wordt leeg gemaakt, zodat bij het wijzigen het aantal
   van de oude straat niet blijft staan.
3. De app vraagt het aantal adressen op en zet het als voorstel in het veld.

| Antwoord van totaal-aantal | Resultaat |
|---|---|
| 117 | veld: 117, uitleg: "Voorstel van Digitaal Vlaanderen: 117 adressen. Busnummers tellen mee, dus pas het aan als het niet klopt." |
| 0 | veld blijft leeg, uitleg: "Geen aantal gevonden. Vul het aantal huizen zelf in." |
| geen internet of een fout | veld blijft leeg, uitleg: "Geen aantal gevonden. Vul het aantal huizen zelf in." |

- Het aantal is een voorstel: de gebruiker kan het altijd aanpassen.
- Typt de gebruiker zelf een aantal na het kiezen van een suggestie, dan
  overschrijft het voorstel dat getal nooit.
- Geen internet of een fout bij de suggesties: er verschijnt gewoon geen
  lijst, zonder melding. De gebruiker typt zelf verder.
- Geeft de dienst een deelgemeente in plaats van de gemeente, dan vindt
  totaal-aantal misschien 0 adressen. Dan vult de gebruiker het aantal zelf in.
- Toetsenbord: pijl omlaag en omhoog lopen door de suggesties, Enter neemt
  de actieve suggestie over (en bewaart het formulier dan niet), Escape
  sluit de lijst.
- Tekst van de dienst komt altijd met textContent op het scherm.



## Features

### Zeker

- Straten toevoegen, bekijken, wijzigen en verwijderen, met gemeente en
  aantal huizen
- Start, pauze en finish om de werktijd te meten
- Straten aanvinken als ze klaar zijn
- Resultaat: percentage, gemiste straten, benzinekost, netto winst, per uur
- Gegevens blijven bewaard na het herladen van de pagina
- Verbruik, prijs per liter en kilometers zijn altijd aan te passen
- Straat zoeken: de app toont de gemeente en stelt het aantal huizen voor.
  De gebruiker kan dat aantal aanpassen.
- Geschiedenis van de rondes, met het gemiddelde tempo in huizen per uur

### Misschien

- Locatie als optie: kaart met de gereden weg en voorstel van de kilometers.
  Wie weigert, vult alles zelf in.

### Niet

- Een factuur versturen: daarvoor is een server nodig
- De beste route berekenen
- Controleren of een folder echt in de bus zit: dat kan gps niet weten

