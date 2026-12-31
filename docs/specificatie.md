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

Zonder straten is er nog geen ronde, dus heeft een percentage geen zin.
Bovendien geeft 0 / 0 in JavaScript NaN.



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

Is de werktijd meer dan 0 maar korter dan 5 minuten, dan toont "Per uur"
"Te kort: minstens 5 minuten", ook als er nog geen netto winst is. Precies
5 minuten telt wel mee. Het is dezelfde grens als bij het gemiddelde tempo
(zie Geschiedenis), ook vergeleken in hele milliseconden. Zonder die regel
geeft 77,84 euro in 9 seconden 31136 euro per uur.

| Netto winst | Werktijd | Per uur |
|---|---|---|
| 77,84 euro | 9 seconden | "Te kort: minstens 5 minuten" |
| 77,84 euro | 4 min 59 s | "Te kort: minstens 5 minuten" |
| 77,84 euro | precies 5 minuten | € 934,08 |
| nog niet ingevuld | 9 seconden | "Te kort: minstens 5 minuten" |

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
  Een dubbele klik bewaart de ronde maar één keer.

### Navigatie

Op een gsm staan vast onderaan drie knoppen, vanaf 800px breed staan ze
bovenaan: "Ronde", "Planning" en "Geschiedenis". Ze zijn er altijd, ook
tijdens een ronde. Er zijn geen knoppen "Terug".

- Ronde: toont Mijn ronde, Onderweg of Resultaat, volgens de ronde (zie de
  tabel hieronder).
- Planning: opent het scherm Planning.
- Geschiedenis: opent het scherm Geschiedenis.
- Tijdens een ronde kan de gebruiker Planning en Geschiedenis bekijken en
  met "Ronde" terugkeren. De tijd loopt gewoon door.
- De knop van het open scherm heeft aria-current="page" en valt ook zonder
  kleur op: een dikke balk en vettere tekst.
- Een klik op de knop die al open is, doet niets. Een open formulier
  blijft dan open.
- Naar een ander scherm gaan: een open formulier gaat dicht en het nieuwe
  scherm begint bovenaan.
- Een dubbele klik: de tweede klik doet niets op het nieuwe scherm. Een
  klik in de inhoud tot 0,5 seconde na een wissel van scherm telt niet.
- De vaste navigatie bedekt nooit de laatste knop, ook niet met de rand
  onderaan een iPhone (env(safe-area-inset-bottom)).
- Op een gsm verdwijnt de navigatie zolang een tekst-, getal- of
  datumveld de focus heeft. Dan is het toetsenbord open en zo bedekt de
  navigatie het veld niet. Een vinkje verbergt de navigatie niet. Vanaf
  800px blijft de navigatie altijd zichtbaar.

Na het herladen van de pagina toont de app altijd de tab "Ronde":

| Bewaarde ronde | Scherm |
|---|---|
| geen | Mijn ronde |
| loopt nog (ook tijdens een pauze) | Onderweg, de teller loopt gewoon verder |
| gestopt | Resultaat |

Stond Planning of Geschiedenis open, dan toont de app na het herladen ook
het scherm uit deze tabel.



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

### De weg in Onderweg

Bovenaan Onderweg staat een ronde weg: donkergrijs, met een gele
stippellijn in het midden. Het deel dat klaar is (het percentage van
regel 1), is groen. Het begint bovenaan en loopt met de klok mee. Een
kleine bestelwagen, van bovenaf gezien, rijdt mee tot het einde van het
groen, met de voorkant in de rijrichting. In het midden staan groot het
percentage en daaronder de werktijd.

| Situatie | Resultaat |
|---|---|
| 0 % | geen groen, de wagen staat bovenaan |
| 53 % | iets meer dan de helft groen, de wagen staat net voorbij onderaan |
| 100 % | de hele weg groen, onder de weg "Alle straten zijn klaar" |
| geen huizen | in het midden "Voeg eerst een straat toe", de weg op 0 % |

- Een straat aanvinken of uitvinken: de wagen rijdt in ongeveer 600 ms
  vloeiend naar de nieuwe plaats. Bij uitvinken rijdt hij terug, ook van
  100 % naar minder. Snel na elkaar tikken: hij rijdt door naar de laatste
  stand, zonder te springen.
- Bij het openen van Onderweg en na het herladen staat alles meteen juist,
  zonder rit vanaf 0.
- Vraagt het toestel minder beweging (prefers-reduced-motion), dan rijdt de
  wagen niet, maar de stand is wel juist.
- De ruimte voor "Alle straten zijn klaar" is er altijd, ook leeg. Zo
  verspringt de lijst niet. Een schermlezer leest de zin voor als hij
  verschijnt (role="status").
- De tekening is verborgen voor schermlezers. Het percentage en de werktijd
  blijven gewone tekst.
- Op een gsm is de weg ongeveer 240px breed, vanaf 800px 280px. Op een
  scherm van 320px valt niets buiten beeld.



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
- Is de werktijd meer dan 0 maar korter dan 5 minuten, dan toont per uur
  "Te kort: minstens 5 minuten", ook als nog niet alle velden ingevuld zijn.
- Per uur verschijnt als bedrag, bv. "€ 19,46", zonder "per uur" erachter:
  dat staat al in het label.
- De vier waarden blijven bewaard na het herladen van de pagina.
- Na "Nieuwe ronde" zijn alleen de kilometers leeg. Verbruik, prijs per
  liter en verdiend bedrag blijven staan.



## Geschiedenis

Klikt de gebruiker in Resultaat op "Nieuwe ronde", dan bewaart de app de
ronde eerst in de geschiedenis. Ze bewaart alleen de basisgegevens:

- datum: de dag van de start
- werktijd, in uren (een kommagetal, bv. 1,5)
- gedane huizen en totaal huizen
- de namen van de gemiste straten
- kilometers, verbruik, prijs per liter en loon (het verdiende bedrag)

Percentage, netto winst en per uur worden niet bewaard. De app berekent ze
telkens opnieuw met regels 1 tot 4.

Het scherm Geschiedenis toont de rondes, de nieuwste eerst. Per ronde:
datum, werktijd, percentage, netto winst en per uur, en een knop
"Verwijder". Verwijderen vraagt eerst "Ronde van 18/12/2026 verwijderen?".
Na het verwijderen gaat de focus naar de titel "Geschiedenis".

### Gemiddeld tempo

Bovenaan staat het gemiddelde tempo in huizen per uur:

tempo = alle gedane huizen samen / alle werktijd samen

Alleen rondes van minstens 5 minuten werktijd tellen mee, en dus ook alleen
hun huizen. Precies 5 minuten telt wel mee. De app vergelijkt in hele
milliseconden: Math.round(uren * 3600000) >= 300000. Een kortere ronde blijft
wel in de geschiedenis staan. Zonder die regel geeft een ronde van
7 seconden met 600 huizen 308571 huizen per uur, en dan past in de planning
altijd alles.

Afronden: naar beneden op een heel getal. De werktijd wordt eerst afgerond
op hele milliseconden. Anders geeft 110 huizen in 1,1 uur 99,99999999999999
en dus 99 in plaats van 100.

tempo = Math.floor(huizen * 3600000 / Math.round(uren * 3600000))

| Rondes | Resultaat |
|---|---|
| 600 huizen in 4 uur, 400 in 3 uur, 540 in 5 uur | 1540 / 12 = 128,33: "Gemiddeld tempo: 128 huizen per uur" |
| 110 huizen in 1,1 uur | "Gemiddeld tempo: 100 huizen per uur" |
| 600 huizen in 7 seconden | "Nog geen tempo: er is nog geen ronde van minstens 5 minuten." |
| 600 huizen in 4 min 59 s | "Nog geen tempo: er is nog geen ronde van minstens 5 minuten." |
| 600 huizen in precies 5 minuten | "Gemiddeld tempo: 7200 huizen per uur" |
| 600 huizen in 7 seconden en 600 in 4 uur | alleen de ronde van 4 uur telt: 600 / 4 = "Gemiddeld tempo: 150 huizen per uur" |
| geen rondes | "Nog geen tempo: er is nog geen ronde van minstens 5 minuten." |
| rondes met samen 0 werktijd | "Nog geen tempo: er is nog geen ronde van minstens 5 minuten." |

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
- Is de bewaarde geschiedenis geen geldige lijst, dan komen de
  voorbeeldrondes terug. Een kapotte ronde in de lijst valt weg, de andere
  blijven (zie Bewaren in de browser).

### Grafiek: huizen per uur

Tussen het gemiddelde tempo en de lijst staat een staafgrafiek met de
titel "Huizen per uur". Zo ziet de bezorger waar het gemiddelde tempo van
de planning vandaan komt.

- Een groene staaf per ronde, met het tempo erboven en de datum eronder,
  kort als "22/12". Het tempo van één ronde is het tempo van regel
  "Gemiddeld tempo", maar met alleen die ronde.
- De laatste 8 rondes, de oudste links en de nieuwste rechts.
- Een horizontale stippellijn op de hoogte van het gemiddelde tempo
  bovenaan. De tekst "Gemiddeld" staat naast de titel, met een stukje
  stippellijn ervoor. Zo staat ze nooit op een getal of een staaf.
- Hoogte: het hoogste getal van de staven en het gemiddelde samen is 100 %.
  Een hoogte heeft 1 cijfer na de komma.
- Evenveel kolommen als staven: ook 1 of 2 rondes vullen de breedte. Een
  staaf is hoogstens ongeveer 64px breed, in het midden van haar kolom.

Met de 3 voorbeeldrondes:

| Datum | Tempo | Hoogte |
|---|---|---|
| 18/12 | 600 / 4 = 150 | 100 % |
| 20/12 | 400 / 3 = 133 | 88,7 % |
| 22/12 | 540 / 5 = 108 | 72 % |
| Gemiddeld | 128 | 85,3 % |

De hoogte rekent met het afgeronde tempo: 133 / 150 is 88,7 %.

| Situatie | Resultaat |
|---|---|
| Geen rondes, of geen enkele ronde van minstens 5 minuten | geen grafiek en geen titel |
| Een ronde van minder dan 5 minuten, ook zonder werktijd | staat niet in de grafiek en telt niet mee in het gemiddelde, ook haar huizen niet. Bv. 300 huizen in 3 uur, 500 in 0 uur en 200 in 2 uur: 500 / 5 = 100 |
| Tempo 0 | geen staaf, wel het getal 0 en de datum |
| Alle tempo's 0 | alle hoogtes 0, de lijn op de bodem, geen deling door 0 |
| Meer dan 8 rondes | alleen de laatste 8, het gemiddelde blijft dat van alle rondes (de lijn kan dan boven alle staven liggen) |

- Opent de gebruiker Geschiedenis, dan groeien de staven vanaf de onderkant:
  elk in 500 ms, telkens 60 ms na de vorige.
- Na het verwijderen van een ronde springen de staven meteen naar hun
  nieuwe hoogte, zonder opnieuw te groeien.
- Vraagt het toestel minder beweging (prefers-reduced-motion), dan staan de
  staven meteen juist.
- Een schermlezer leest de grafiek als een lijst, bv. "18/12: 150 huizen
  per uur". De stippellijn en "Gemiddeld" leest hij niet: het gemiddelde
  staat al bovenaan.
- 8 staven op een scherm van 320px: niets valt buiten beeld of over
  elkaar.

### Edge cases

| Situatie | Resultaat |
|---|---|
| Bedragen niet ingevuld | de ronde wordt bewaard, netto winst en per uur tonen "–" |
| Een negatief bedrag | bewaard als niet ingevuld, dus ook "–" |
| Werktijd 0 | per uur: "Nog geen werktijd gemeten", zoals in Resultaat |
| Werktijd meer dan 0 maar korter dan 5 minuten | per uur: "Te kort: minstens 5 minuten", zoals in Resultaat |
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
| Kerkstraat | Voorbeeldgemeente | 10000 | straat wordt bewaard |
| Kerkstraat | Voorbeeldgemeente | 10001 of meer | melding: "Een straat heeft hoogstens 10000 huizen" |
| 100 tekens | Voorbeeldgemeente | 120 | straat wordt bewaard |
| 101 tekens of meer | Voorbeeldgemeente | 120 | melding: "De naam van de straat heeft hoogstens 100 tekens" |
| Kerkstraat | 100 tekens | 120 | straat wordt bewaard |
| Kerkstraat | 101 tekens of meer | 120 | melding: "De gemeente heeft hoogstens 100 tekens" |

Spaties vooraan en achteraan de naam en de gemeente tellen niet mee, ook
niet voor de 100 tekens.

Dezelfde straat mag meer dan één keer in dezelfde gemeente staan.

Bij het eerste gebruik toont de app vier voorbeeldstraten in
Voorbeeldgemeente: Kerkstraat 120, Molenweg 200, Lindelaan 220 en
Parkstraat 60 huizen. Samen zijn dat 600 huizen. Verwijdert de gebruiker
alle straten, dan blijft de lijst leeg.

Bovenaan Mijn ronde staat een overzicht met het aantal straten en huizen,
bv. "4 straten · 600 huizen" of "1 straat · 1 huis".

Verwijderen vraagt eerst "Kerkstraat (Voorbeeldgemeente) verwijderen?".
Staat die straat open in het formulier, dan gaat het formulier dicht.



## Straat zoeken

Bron: Digitaal Vlaanderen. Twee gratis diensten, zonder API key:

- Suggestion geeft suggesties, bv. `{"SuggestionResult":["Voorbeeldstraat, Voorbeeldgemeente"]}`
- totaal-aantal geeft het aantal adressen in een straat, bv. `{"aantal":117}`

Terwijl de gebruiker de naam van de straat typt, toont de app maximaal
5 suggesties onder het veld, met "Bron: Digitaal Vlaanderen" eronder. Ze
vraagt er 5 aan de dienst.

Onder het veld "Naam van de straat" staat altijd: "Wat je hier typt, gaat
naar Digitaal Vlaanderen om straten te zoeken."

- Zoeken begint pas vanaf 3 letters (spaties vooraan en achteraan tellen
  niet mee) en 300 ms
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
   Tijdens het ophalen staat onder het veld "Aantal adressen ophalen…".

| Antwoord van totaal-aantal | Resultaat |
|---|---|
| 117 | veld: 117, uitleg: "Voorstel van Digitaal Vlaanderen: 117 adressen. Busnummers tellen mee, dus pas het aan als het niet klopt." |
| 0 | veld blijft leeg, uitleg: "Geen aantal gevonden. Vul het aantal huizen zelf in." |
| geen internet of een fout | veld blijft leeg, uitleg: "Geen aantal gevonden. Vul het aantal huizen zelf in." |

- Bij 1 staat er "1 adres" in plaats van "1 adressen".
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
- Het veld van de naam verlaten sluit de lijst ook.
- Tekst van de dienst komt altijd met textContent op het scherm.



## Planning

Dit is het sterke punt van de app. Een bezorger heeft niet elke dag even
veel tijd en weet vooraf niet of al zijn straten voor de deadline lukken.
De planning verdeelt de straten van Mijn ronde over de dagen waarop hij
tijd heeft, met de gemiste straten van vorige keer eerst, en zegt meteen
of alles past.

### Invoer

- De straten van Mijn ronde.
- Dagen: een datum en een aantal uren, bv. 2,5.
- Een deadline: de laatste datum waarop alles klaar moet zijn. Verplicht.
- Het tempo in huizen per uur.

### Tempo

Het tempo komt uit de geschiedenis (gemiddeld tempo, zie Geschiedenis).
De gebruiker kan het aanpassen. Onder het veld staat waar het vandaan komt:
"Uit je geschiedenis" of "Zelf ingevuld".

- Een zelf ingevuld tempo wint, ook als de geschiedenis later een ander
  tempo geeft.
- Maakt de gebruiker het veld leeg, dan neemt de app weer het tempo uit de
  geschiedenis. Verlaat hij het lege veld, dan staat dat tempo er weer in,
  of blijft het leeg als er geen is.
- Is er geen tempo in de geschiedenis of is het 0, dan vult de gebruiker
  het zelf in.
- Een tempo is een geheel getal van 1 of meer. Anders: "Vul een geheel
  tempo van 1 of meer in".
- Bij een ongeldig eigen tempo, bv. 0, staan onder het veld "Zelf
  ingevuld" en die melding. Er komt geen planning: bovenaan staat dan
  "Vul een tempo in", zoals bij "Geen tempo" in de Edge cases.

### Regels

1. Capaciteit van een dag in huizen, naar beneden afgerond. Eerst naar hele
   minuten: Math.floor(Math.round(uren * 60) * tempo / 60). Zo is 2,3 uur
   aan 100 per uur 230 en niet 229.
2. Dagen voor vandaag en dagen na de deadline tellen niet mee. Vandaag en
   de deadline zelf tellen wel mee.
3. Volgorde van de straten: eerst de straten die in de nieuwste ronde van
   de geschiedenis gemist zijn, dan de andere. Binnen elke groep de meeste
   huizen eerst, en bij evenveel huizen de volgorde van de lijst.
4. Elke straat komt op de vroegste dag waar ze helemaal past. Een straat
   wordt nooit gesplitst.
5. Past een straat nergens, dan komt ze in "Past niet in de planning".
6. Geschatte tijd per dag in minuten, naar boven afgerond:
   Math.ceil(huizen * 60 / tempo).

Gemiste straten:

- De geschiedenis bewaart alleen de namen van de gemiste straten. Een
  straat telt als gemist als haar naam in de nieuwste ronde gemist is.
- Twee straten met dezelfde naam (bv. in twee gemeenten) krijgen dus
  allebei voorrang.
- De voorbeeldrondes tellen mee, net zoals voor het tempo.

### Voorbeelden

Tempo 128, straten van 120, 200, 220 en 60 huizen, dagen van 2 en 3 uur:
capaciteit 256 en 384.

| Gemist in de laatste ronde | Dag 1 (256) | Dag 2 (384) | Past niet | Bovenaan |
|---|---|---|---|---|
| geen | 220 | 200, 120 en 60 | – | "Alles past in de planning" |
| de straat van 60 | 60 en 120 | 220 | 200 | "200 huizen passen niet in de planning" |

Geschatte tijd zonder gemiste straten: dag 1 is 220 huizen, dus 104 minuten
("1 u 44 min"). Dag 2 is 380 huizen, dus 179 minuten ("2 u 59 min").

### Datums

- Vandaag is de lokale datum van het toestel (getFullYear, getMonth,
  getDate), niet toISOString. Die geeft de datum in UTC: in België is het
  net na middernacht dan nog de dag ervoor. Om 00.30 uur is het dus al de
  nieuwe dag.
- De app bepaalt vandaag opnieuw telkens als ze de planning berekent.
- Een datum verschijnt als dd/mm/jjjj, bv. 30/12/2026.

### Het scherm Planning

- De knop "Planning" in de navigatie opent het scherm Planning, ook
  tijdens een ronde (zie Navigatie). Stond Planning open, dan toont de app
  na het herladen de tab "Ronde".
- Bovenaan: "Alles past in de planning", of hoeveel huizen niet passen,
  bv. "200 huizen passen niet in de planning" of "1 huis past niet in de
  planning".
- Per dag, op datum: de datum, de uren (bv. "3 uur" of "2,5 uur"), de
  straten, het aantal huizen en de geschatte tijd. Bij een gemiste straat
  staat "Vorige keer gemist".
- Geschatte tijd in uren en minuten, bv. "1 u 44 min". Onder een uur alleen
  de minuten, bv. "44 min".

| Minuten | Op het scherm |
|---|---|
| 104 | 1 u 44 min |
| 44 | 44 min |
| 60 | 1 u 0 min |
| 120 | 2 u 0 min |
| 0 (een dag zonder straten) | 0 min |

- Een dag die niet meetelt, blijft zichtbaar met de reden: "Telt niet mee:
  voor vandaag" of "Telt niet mee: na de deadline".
- Onderaan "Past niet in de planning" met de straten die nergens passen.

Dagen toevoegen, wijzigen en verwijderen:

| Situatie | Resultaat |
|---|---|
| Datum en 2,5 uur | dag wordt bewaard |
| Geen datum | melding: "Kies een datum" |
| 0, -1, meer dan 24 of leeg | melding: "Vul een aantal uren van meer dan 0 en hoogstens 24 in" |
| 24 uur | dag wordt bewaard |
| Een datum die al in de planning staat | melding: "Deze datum staat al in de planning" |
| Verwijderen | vraagt eerst "Dag van 30/12/2026 verwijderen?" |

Na Bewaar en na het verwijderen van een dag gaat de focus naar de knop
"Dag toevoegen".

### Bewaren

- Dagen, deadline en een zelf ingevuld tempo blijven bewaard na het
  herladen van de pagina.
- De planning zelf wordt niet bewaard. Verandert een straat, een dag, de
  deadline of het tempo, dan berekent de app de planning opnieuw.
- Eerste gebruik: morgen en overmorgen, elk 3 uur, deadline overmorgen.
  Dat klopt ook op het einde van een maand en een jaar: met 30/12/2026 als
  vandaag zijn dat 31/12/2026 en 01/01/2027.

### Edge cases

Er komt geen planning, alleen een duidelijke tekst bovenaan:

| Situatie | Tekst |
|---|---|
| Geen straten | "Voeg eerst een straat toe" |
| Geen dagen | "Voeg eerst een dag toe" |
| Geen deadline | "Kies een deadline" |
| Geen tempo | "Vul een tempo in" |
| Geen dag tussen vandaag en de deadline (ook als de deadline voor vandaag ligt) | "Geen dag tussen vandaag en de deadline" |



## Bewaren in de browser

De app bewaart de straten, de ronde, de vier velden van Resultaat, de
geschiedenis en de invoer van de planning in de browser (localStorage).

### Lezen of bewaren lukt niet

Bv. de browser blokkeert de opslag, of de opslag is vol.

- De app werkt verder met wat ze in het geheugen heeft. Geen enkele knop
  stopt met werken.
- Bovenaan staat "Je gegevens worden niet bewaard in deze browser." De
  melding verschijnt hoogstens één keer (role="alert") en blijft staan tot
  de pagina herlaadt.
- Lukt het lezen niet, dan begint de app zoals bij het eerste gebruik.

### Kapotte gegevens

| Bewaard | Resultaat |
|---|---|
| straten of geschiedenis: geen geldige lijst | de voorbeeldstraten of de voorbeeldrondes |
| een kapotte straat of ronde in de lijst | die valt weg, de andere blijven |
| alleen kapotte straten of rondes | een lege lijst, geen voorbeelden |
| een ronde met een kapotte pauze | geen ronde |
| een kapotte dag in de planning | die valt weg, de andere blijven |
| twee dagen met dezelfde datum | de eerste blijft, de andere valt weg |
| een deadline met een foute vorm | de deadline wordt leeg: "Kies een deadline" |

- Een geldige straat heeft een getal als id en volgt de regels van
  Straten: een naam en een gemeente die niet leeg zijn en elk hoogstens
  100 tekens hebben, en een geheel aantal huizen van 1 tot en met 10000.
- Een geldige ronde in de geschiedenis: id, datum en werktijd zijn
  getallen, de werktijd is 0 of meer. Gedane huizen en totaal huizen zijn
  gehele getallen van 0 of meer. Kilometers, verbruik, prijs per liter en
  loon zijn een getal van 0 of meer, of leeg (niet ingevuld). De gemiste
  straten mogen ontbreken: zo'n ronde blijft.
- Een geldige pauze heeft een begin. Het einde is een tijdstip, of leeg
  als de pauze nog loopt.
- Een geldige dag in de planning heeft een getal als id en volgt dezelfde
  regels als het formulier (zie Dagen toevoegen, wijzigen en verwijderen):
  een datum als JJJJ-MM-DD en een aantal uren van meer dan 0 en hoogstens
  24. Bv. een bewaarde dag met 0, -1 of 30 uur valt weg, een dag met 24 uur
  blijft.
- Een geldige deadline is een datum als JJJJ-MM-DD, of leeg.

### Twee tabbladen

Staat de app in twee tabbladen open, dan mag het ene tabblad geen oude
gegevens tonen. Bv. in tabblad A klikt de gebruiker op Finish. In tabblad B
staat nog Onderweg, en daar vinkt hij een straat aan. Dan zou de ronde weer
verder lopen en klopt de werktijd niet.

Bewaart tabblad A iets, dan leest tabblad B alles opnieuw: de straten, de
ronde, de vier velden van Resultaat, de geschiedenis en de invoer van de
planning. B tekent de lijsten en het scherm opnieuw. B herlaadt de pagina
niet, anders is de getypte tekst weg.

- B blijft op dezelfde tab. Op de tab "Ronde" volgt het scherm de ronde:

| In tabblad A | Tabblad B op de tab "Ronde" |
|---|---|
| Start | Onderweg, de teller loopt |
| Pauze of Verder | Onderweg, met "Verder" of "Pauze" op de knop |
| een vinkje | Onderweg, de wagen rijdt naar de nieuwe plaats |
| Finish | Resultaat |
| Nieuwe ronde | Mijn ronde |

- Gaat B naar een ander scherm, dan telt een klik in de inhoud tot
  0,5 seconde na de wissel niet (zie Navigatie). Zo vinkt B in het
  voorbeeld geen straat meer aan na de finish.
- Planning en Geschiedenis blijven open en tonen de nieuwe gegevens. De
  staven van de grafiek groeien niet opnieuw.
- Een open formulier blijft open, met de tekst erin. Een veld waarin de
  gebruiker typt (Resultaat, tempo, deadline), houdt zijn tekst.
- Een open straatformulier blijft open, ook als A een ronde start. Na
  Bewaar of Annuleer gaat B naar Onderweg. Klikt B dan op Start, dan
  toont B de ronde van A en begint ze geen tweede ronde.
- Verwijdert A de ronde terwijl B op Onderweg staat, dan gaat B naar
  Mijn ronde, zonder fout.

| Situatie | Resultaat |
|---|---|
| B wijzigt een straat die A net verwijderd heeft, en klikt op Bewaar | het formulier blijft open, melding: "Deze straat is verwijderd in een ander tabblad." |
| B wijzigt een dag die A net verwijderd heeft, en klikt op Bewaar | het formulier blijft open, melding: "Deze dag is verwijderd in een ander tabblad." |
| De browser kan niet bewaren | geen gelijk houden en geen extra melding |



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
- Planning: de straten verdelen over de dagen tot de deadline

### Misschien

- Locatie als optie: kaart met de gereden weg en voorstel van de kilometers.
  Wie weigert, vult alles zelf in.

### Niet

- Een factuur versturen: daarvoor is een server nodig
- De beste route berekenen
- Controleren of een folder echt in de bus zit: dat kan gps niet weten

