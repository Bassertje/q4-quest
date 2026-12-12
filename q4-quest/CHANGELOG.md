# Changelog

## 1.10.0

- **Gemiste adventsdeurtjes inhalen:** een deurtje van een eerdere dag dat je niet opende, kun je nu alsnog openen. Je krijgt het weetje van die dag te zien, met "ingehaald, geen XP": de 10 XP blijven voor wie het op de dag zelf opent. Toekomstige deurtjes blijven dicht.

## 1.9.7

- **Adventskalender reageert direct:** het deurtje wiebelt meteen bij een tik en gaat open zodra het is opgeslagen. Eerst wachtte het tot de hele app opnieuw was doorgerekend, wat op een kleine server een paar seconden kon duren.
- **Vloeiender opstarten met nieuwe badges of Laadbingo-stempels:** het scherm met wat nieuw is komt nu als eerste in beeld, in plaats van dat het cockpitscherm eerst verschijnt en er daarna overheen springt. "Verder" gaat meteen door naar het volgende item; het opslaan als gezien gebeurt op de achtergrond.

## 1.9.6

- **Sneeuw vóór de kop (Winterrit, lichte modus):** de vlokjes in de kop vallen nu vóór het logo en het tandwiel-knopje langs, in plaats van erachter. Klikken op het tandwiel werkt gewoon.

## 1.9.5

- **Sneeuw beter zichtbaar (Winterrit, lichte modus):** de vlokjes zijn iets groter, hebben zachte blauwgrijze tinten (een paar zijn kleine pixel-sneeuwvlokjes) en er zijn er wat meer. Ze vallen nu over de hele hoogte van de kop en rond de kilometerteller, in plaats van grotendeels buiten beeld. Nog steeds rustig, en uit bij "minder beweging".
- **Sneeuwpopje:** onderin het kilometerteller-vak ligt nu een dun laagje sneeuw, met daarop een klein pixel-sneeuwpopje met hoge hoed, wortelneus en rode sjaal. Alleen tijdens de Winterrit, in de lichte modus, net als de sneeuw.

## 1.9.4

- **Opgelost: "×2", "×3" enz. op de Laadbingo-kaart waren onzichtbaar in de lichte modus.** Op afgestempelde vakjes had dat kleine getal een witte kleur, maar het staat in de hoek naast de stempel, dus op een witte achtergrond. Het is nu altijd subtiel grijs, in de lichte en de donkere modus.

## 1.9.3

- **Jaaroverzicht pas vanaf eerste kerstdag:** het jaaroverzicht van het lopende jaar komt nu beschikbaar op 25 december in plaats van 1 december. De melding op de cockpit blijft staan tot en met 7 januari, en de melding "Je jaaroverzicht is klaar" verschijnt bij de eerste keer openen vanaf 25 december. Wil je eerder kijken, dan kan dat nog steeds via Instellingen → Voorbeeld jaaroverzicht.

## 1.9.2

- **Op één lading:** je record (de meeste km op één lading) staat nu subtiel bovenaan, met een kroontje. De recordlading heeft ook een klein kroontje in de lijst, en rijd je er met je huidige lading overheen, dan kleurt dat kroontje rood.
- Het bijschrift onder de grafiek *Bereik vs. temperatuur* wordt niet meer afgekapt, maar loopt zo nodig over twee regels.

## 1.9.1

- **Opgelost: de pagina werd breder dan het scherm.** Met een grotere tekstgrootte op je telefoon (bijv. in de Home Assistant-app) konden de kop van de Accu-kaart en het bijschrift van de grafiek *Bereik vs. temperatuur* breder worden dan het scherm. Vooral na een tik op een lading rekte daardoor de hele pagina uit, met grafieken en tegels. De kaarten blijven nu altijd binnen de schermbreedte, en te lange regels worden netjes afgekort.

## 1.9.0

- **Nieuw: Op één lading.** In de Sessies-kaart op de Laden-pagina kies je nu tussen *Laadsessies* en *Op één lading*: een lijst van alles wat je tussen twee keer laden reed, met de gereden km, van hoeveel naar hoeveel procent, hoe lang en hoeveel ritten, en de gemiddelde buitentemperatuur. Tik op een rij voor het geschatte bereik op een volle accu, het verbruik en meer.
- **Grafiek Bereik vs. temperatuur:** elke lading als stip, met een trendlijn die laat zien hoeveel bereik je bij kou inlevert.
- **Records** in Historie: Langste op één lading, Beste bereik en Verste lading bij vorst.
- **Zes nieuwe badges:** Lange adem (300 km op één lading), Marathonlading (500 km), Winterkoning, Zuinige lading, Eén keer per week en een verborgen badge die juist beloont dat je de accu niet ver leegrijdt.
- **Twee nieuwe weekuitdagingen:** *Op één lading* (zoveel km zonder tussendoor te laden) en *Bereikjager* (een lading met een hoog geschat bereik; het doel gaat mee met het seizoen).

## 1.8.0

- **Nieuw: Laadbingo.** Elke laadsessie stempelt het accupercentage waarop hij begon af op een bingokaart van 1 tot 99 (met een gratis ★). Ook je laadsessies van vóór de update tellen mee.
  - Een volle rij, kolom of diagonaal levert 150 XP op, een volle kaart 1.000 XP. Daarna begint automatisch een nieuwe kaart; oude kaarten blijven terug te kijken.
  - Op de Laden-pagina staat een tegel met je kaart in het klein, hoeveel vakjes je hebt en welke lijn bijna vol is. Tik erop voor de hele kaart, met per vakje hoe vaak je daar begon en wanneer voor het eerst.
  - Acht nieuwe badges in de categorie Laden, zoals Eerste bingo, Vaste prik, Dubbelgangers en een verborgen badge.
  - Nieuwe vakjes en bingo's verschijnen in de meldingen bij het opstarten, en de Laadbingo staat ook in het jaaroverzicht en op de deelkaart.

## 1.7.0

- **Nieuw: evenementen, te beginnen met de Winterrit** (6 december t/m 1 januari, elk jaar).
  - **Thema-uitdagingen (2026):** Lichtjesroute, Pakjesronde, Vol voor de feestdagen en Oliebollenweek vervangen in december de gewone weekuitdagingen, elk goed voor 150 XP.
  - **Zeven evenement-badges** met jaartal, zoals Kerstrit 2026, Rendier-express 2026 en de verborgen Witte kerst 2026, in een nieuwe categorie **Evenementen**. Ze zijn alleen tijdens het evenement te halen; daarna zie je welke je hebt gehaald en welke niet.
  - **Adventskalender** op de cockpit (6–31 december): open elke dag het deurtje van vandaag voor een weetje over je eigen ritten en 10 XP.
  - **Versiering:** sneeuw in de lichte modus, knipperende lampjes rond de kilometerteller in de donkere modus, een kerstmutsje op het Cockpit-icoon en sneeuwvlokjes in de meldingen. Op 1 januari vuurwerk.
  - **Jaaroverzicht:** een kaart "Winterrit 2026", en op 31 december de melding dat je jaaroverzicht klaar is.
  - In **Instellingen** zet je de **Feestmodus** uit (geen versiering, de rest werkt gewoon) en bekijk je een **Voorbeeld Winterrit** zonder dat er iets wordt opgeslagen.

## 1.6.6

- **Vegen door de meldingen bij het opstarten:** veeg naar links voor de volgende melding en naar rechts om terug te gaan. De knop "Verder" werkt nog steeds, en op een computer kun je ook de pijltjestoetsen gebruiken.

## 1.6.5

- **Uitleg achter ⓘ** staat nu in een eigen, licht getint kader, als kort lijstje in plaats van één lange alinea (Geladen, Verbruik en Groen).
- **Groen:** CO₂, benzine en bomen staan nu als tegels, net als de andere tegels: "1.343 kg · bespaard", "719 liter · niet verbrand", "67,2 · jaar CO₂-opname".
- **Grafieken:** elk label onder de x-as staat nu precies onder zijn eigen staaf, ook als er maar één of twee staven zijn. Alleen bij veel staven wordt een deel overgeslagen.
- **Levelkaart:** "nog X XP tot level N".
- **Drukste dag** wordt voluit geschreven ("Maandag"); past het niet, dan wordt de tekst iets kleiner.
- **"Alles" heet nu "All-time"** in de periodekeuze en in de kopjes. Je bewaarde keuze blijft gewoon werken.
- **Sessies filteren:** met de knopjes Alle · AC · DC in de kop van de sessielijst zie je alleen AC- of DC-sessies uit de gekozen periode.

## 1.6.4

- **Accubereik** staat nu overal als "71% → 100%", met een procentteken bij beide getallen.
- **Cockpit:** de tegels "Op rij gereden" en "Accu · bereik" staan nu vóór de Badges-kaart; die staat helemaal onderaan.
- **Historie bij Alles:** de tegel Gereden toont je echte kilometerstand ("totaal"). In de grafiek staat links een grijze staaf "eerder" met de kilometers van vóór de start van de meting, zodat het totaal onder de grafiek gelijk is aan je kilometerstand. Rijdagen, Gem. per dag en Drukste dag blijven over de gemeten dagen gaan.
- **Lopende laadsessie:** in plaats van "bezig" staat er "● nu" met een rustig knipperend rood bolletje, en de balk van die sessie heeft een zachte, bewegende glans. De rode streep links is weg. Heb je "minder beweging" aangezet op je toestel, dan staan de animaties stil.

## 1.6.3

- **Opgelost: geen updates meer na een herstart van Home Assistant.** Als Home Assistant herstartte terwijl de add-on opnieuw probeerde te verbinden, kon die poging blijven hangen en kwamen er geen nieuwe gegevens meer binnen (zoals de kilometerstand). De add-on breekt zo'n poging nu na 30 seconden af en probeert het opnieuw, en controleert elke minuut of de verbinding nog leeft. Gemiste metingen worden daarna uit de geschiedenis van Home Assistant opgehaald.

## 1.6.2

- **Levelkaart rustiger:** de XP-tekst naast het level is weg. Onder de balk staat nu één regel: links je totaal ("26.837 XP"), rechts "nog 763 tot level 23", net als bij de weekuitdaging.
- **Rangenoverzicht:** bovenaan staat nu je totaal aan XP, met daaronder hoeveel uit kilometers komt en hoeveel bonus.

## 1.6.1

- **Historie-tegel "Gem. per dag"** (was "Gem. per rijdag"): de gereden km gedeeld door alle dagen in de periode, ook de dagen dat je niet reed. Daaronder nog steeds je hoogste dagafstand.
- **Historie-tegel "Gereden"** toont nu de periode zelf, bijvoorbeeld "2 nov – 11 nov" (met jaartal als de periode over de jaarwisseling loopt).

## 1.6.0

- **Periodekeuze ook op Historie:** dezelfde knop Week · Maand · Jaar · Alles met ‹ › als op Laden. Elke pagina onthoudt haar eigen keuze (standaard Alles).
- **Historie vernieuwd:** vier tegels bovenaan (Gereden, Rijdagen, Gem. per rijdag en Drukste dag), daaronder de km-grafiek die de periode volgt (per dag bij Week en Maand, per maand bij Jaar en Alles) met een samenvatting zoals "705 km · 12 okt – 11 nov". De oude knoppen Dag/Week/Maand en de pijltjes in de grafiek zijn weg.
- **Ritblokken volgen de periode;** de records blijven over alle tijd ("Records · altijd").
- **Laden: vierde tegel Gem. laadvermogen** met de gemiddelden voor AC en DC. De vier tegels staan nu in een raster van 2×2, net als op Historie.
- **Grafieken:** het eerste en laatste label onder de x-as vallen nu altijd binnen de grafiek.
- Kleine opmaak: "november 2026 · gem. 4,8 °C" heeft weer spaties, en op een smal scherm (375px) springt geen tekst meer naar een extra regel.

## 1.5.1

- **Nieuwe volgorde op Laden:** de accugrafiek staat nu bovenaan, daarna de periodekeuze, de tegels, Geladen, Groen en de sessies. De kop "Los van de periode" is weg.
- **Groen volgt de periode:** CO₂ bespaard, benzine niet verbrand, het aantal bomen en de pixel-boompjes gelden nu voor de gekozen week, maand, jaar of alles. De balk naar de volgende Groen-badge toont altijd je totaal: "Totaal X kg · nog Y kg tot …", of "Alle Groen-badges gehaald".
- **Accugrafiek:** de laadmomenten zijn duidelijker zichtbaar (AC lichter, DC feller rood), en de legenda heeft precies dezelfde kleuren.
- **Sessie-details:** bij Type staat alleen nog "AC" of "DC".

## 1.5.0

- **Periodekeuze op de Laden-pagina:** kies bovenaan Week, Maand, Jaar of Alles (standaard Alles; je keuze wordt onthouden). Met de pijltjes ‹ › blader je door eerdere weken, maanden of jaren. De tegels, de grafiek Geladen en de sessielijst volgen de gekozen periode.
- **Grafiek Geladen:** per dag bij Week en Maand, per maand bij Jaar en Alles. Alle dagen of maanden van de periode staan erin, ook als er niet geladen is; de tijd vóór je eerste meting is gedimd.
- **Tegels gelijkgetrokken:** Sessies, Geladen en Verbruik hebben nu precies dezelfde opbouw: label, waarde en één regel uitsplitsing ("8 AC · 1 DC", "AC X · DC Y", "per 100 km"). Uitleg zit achter de ⓘ.
- **Verbruik per periode:** berekend over de gekozen periode (geladen kWh plus het verschil in accupercentage, gedeeld door de km). Onder de 100 km zie je "te weinig data".
- **Accugrafiek:** eigen keuze 24 uur, 7 dagen of 30 dagen, los van de periodekeuze. Een scheidingskop "Los van de periode" boven Accu en Groen maakt duidelijk dat de periodeknop daar niet voor geldt; Geladen en Sessies tonen de gekozen periode in hun titel.
- **Bijgewerkt-label** in de kilometerteller is groter en beter zichtbaar (en nog duidelijker als de laatste update ouder is dan 6 uur).

## 1.4.1

- **Sessielijst (Laden) vernieuwd:** sessies staan per maand onder een kop ("November 2026"), met korte datums ("ma 9 nov"). Elke rij heeft links het AC/DC-label, in het midden datum en "tijd · duur", en rechts de kWh en "start → eind%". Onder elke rij laat een dunne balk zien hoe vol de accu was en hoeveel erbij kwam. De pixel-accu is weg.
- **Details per sessie:** tik op een sessie voor begin- en eindtijd, het gemiddelde vermogen en of het type (AC/DC) van de sensor komt of is afgeleid. Er is steeds één sessie tegelijk open.
- **Streak- en Accu-kaart** hebben nu dezelfde opbouw als Vandaag/Week/Maand: "Op rij gereden – 9 dagen" en "Accu · bereik – 87% · 335 km".
- **Bijgewerkt-indicator:** de regel "Bijgewerkt … geleden" onder de kilometerteller is weg. Rechtsonder in het LCD-scherm staat nu een klein label (bijv. "↻ 3U"); ouder dan 6 uur wordt het duidelijker zichtbaar. Tik of beweeg erover voor de volledige tekst.

## 1.4.0

- **Verbruik nauwkeuriger:** het verbruik telt nu ook mee hoeveel de accu leger of voller is geworden: verbruikte energie = geladen kWh + (accupercentage aan het begin − aan het eind) × accucapaciteit, gedeeld door de gereden km. Het venster van 30 dagen begint nooit vóór je eerste meting van kilometerstand én accu, en het verbruik verschijnt vanaf 300 km. Dezelfde methode geldt voor de weekbadges (Zuinige week, Winterhard), de zuinigheidsuitdaging, de maandgrafiek en de CO₂-schatting.
- **Badges worden nooit afgepakt:** gehaalde badges worden vastgelegd. Klopt een badge met een nieuwe berekening niet meer, dan blijft hij gewoon staan.
- **Laden-pagina:** grafiek met geladen kWh per week (AC en DC), een accu-tijdlijn van de laatste 7 dagen met je laadsessies, een kleine pixel-accu per sessie ("76 → 98%"), en in Groen een rij boompjes en de voortgang naar de volgende Groen-badge. De uitleg bij Verbruik en Groen zit nu achter een ⓘ-icoon.
- **Weekuitdaging-kaart** netter uitgelijnd: label en "+100 XP" bovenaan, titel en opdracht over de volle breedte, en onderaan voortgang en resterende dagen.
- "Bomen (een jaar)" heet nu **Gelijk aan**: "X bomen die een jaar lang CO₂ opnemen" (Laden-scherm, jaaroverzicht en deelkaart).

## 1.3.3

- **Cockpit opnieuw ingedeeld:** kilometerteller, level, weekuitdaging, vandaag/week/maand, dan de nieuwe kaart **Badges**, en onderaan Streak naast Accu.
- **Badges-kaart:** links je laatst ontgrendelde badge, rechts je gevolgde badge met een pixel-voortgangsring om het icoon en "nog X" eronder. Tik op een helft om die badge direct op het Badges-scherm te openen. De losse kaart voor de gevolgde badge is weg.
- **Accu-kaart:** accupercentage en actieradius samen op één kaart ("90% · 338 km").
- **Nieuwe iconen in lichte stijl:** het add-on-icoon en -logo, en nu ook een favicon en een icoon voor het beginscherm van je telefoon: een rode pixel-gamecontroller met "Q4" op een lichte achtergrond met scanlines en een zachte gloed.

## 1.3.2

- **Navigatie instelbaar:** kies in Instellingen → Navigatie tussen Boven (standaard), Onder of Automatisch. Boven is een balk die onder de kop blijft staan tijdens het scrollen, met een rode streep onder de actieve tab. Automatisch zet de navigatie onderaan in de Home Assistant-app en bovenaan in de browser. De keuze wordt bewaard.
- **Nettere lijsten:** ritblokken, laadsessies, records en weekuitdagingen hebben nu een vaste opbouw van twee regels: datum of naam links en de waarde rechts (vet, nooit afgebroken), met daaronder klein het tijdvak (of "rond HH:MM"), de temperatuur en andere details.
- Op smalle schermen blijven waarde en eenheid in de cockpit-tegels bij elkaar.

## 1.3.1

- De kaart "Volgende bestemming" is van de cockpit verwijderd. De Wereldreis-bestemmingen zijn gewoon badges en blijven te volgen via de kaart met de gevolgde badge (tik op een badge en kies Volgen). De automatische keuze van de gevolgde badge is ongewijzigd.

## 1.3.0

- **Weekuitdaging:** elke week (vanaf maandag 00:00) krijg je één uitdaging: een aantal km, een aantal rijdagen, hooguit een aantal keer laden, of zuinig rijden. Het doel past zich aan aan je laatste vier weken (met vaste startwaarden zolang die er nog niet zijn), en het type wisselt elke week. De cockpit toont doel, voortgang en resterende dagen. Gehaald = 100 bonus-XP en een melding in het reveal-scherm. Alle uitdagingen en resultaten staan in Historie. Nieuwe badges: Uitdager (10), Doorzetter (25) en Een jaar vol uitdagingen (52).
- **Weekterugblik:** de eerste keer dat je de app in een nieuwe week opent, zie je eerst een kaart "Vorige week" met je km, laadsessies en het opvallendste feit (een nieuw record, je weekuitdaging, of je beste dag).
- **Temperatuur:** met de nieuwe optie `temperature_entity` leest de app de buitentemperatuur mee (ook terug in de tijd). Je ziet de temperatuur bij je ritten en per dag, en in Historie een grafiek met verbruik per maand en de gemiddelde temperatuur. Nieuwe badges: IJskoud (rit gestart onder 0 °C) en Winterhard (een koude week toch zuinig).
- **Groen:** schatting van de CO₂ die je bespaart ten opzichte van een benzineauto, de liters benzine die je niet verbrandt, en hoeveel bomen dat zijn. Te zien op het Laden-scherm, in het jaaroverzicht en op de deelkaart. De factoren zijn in te stellen met `co2_petrol_kg_per_km`, `co2_grid_kg_per_kwh` en `petrol_l_per_100km`. Nieuwe badges: Groene start, Eerste ton, Klimaatkampioen en Nooit meer tanken.
- Alle nieuwe badges hebben een eigen pixel-art icoon en worden met terugwerkende kracht berekend; badges met voortgang zijn te volgen. XP en levels worden automatisch herberekend.

## 1.2.0

- **Wereldreis:** de categorie Mijlpalen is vervangen door een wereldreis met bestemmingen, elk met een eigen pixel-art icoon en een kort verhaal: Kármánlijn (100 km), Aanmeren bij het ISS (408 km), 1.000 km, Alle wegen leiden naar Rome (1.650 km), Route 66 (3.940 km), Over de plas (5.860 km), Trans-Siberië Express (9.289 km), Down Under (16.600 km), De Chinese Muur (21.196 km), Pan-Americana (30.000 km) en Rondje aarde (40.075 km). XP = km ÷ 10. De Maanreis blijft legendarisch.
- Het verhaal staat bij de badge, in het reveal-scherm, en als hint bij badges die je nog niet hebt (met je voortgang).
- **Cockpit:** "Volgende mijlpaal" is nu **Volgende bestemming**, met icoon, naam, voortgang, "nog X km" en het verhaal.
- De kale mijlpalen (2.500 tot en met 100.000 km en de doorlopende per 25.000 km) zijn verdwenen. 1.000 km en Rondje aarde behouden hun datum. Volgde je een verwijderde mijlpaal, dan kiest de app weer automatisch. Nieuwe bestemmingen die je al hebt gehaald, verschijnen bij het volgende openen in het reveal-scherm.
- XP en levels worden automatisch herberekend.

## 1.1.0

- **Deel je jaar:** het jaaroverzicht eindigt met een deelkaart (een afbeelding van 1080×1920 in de stijl van je thema) met je gereden km van dat jaar, je hoogtepunten, je level en rang en de badges van dat jaar. Er staat niets herleidbaars op: geen kilometerstand van de auto en geen datums of tijden. Met **Delen** gaat de afbeelding naar het deelmenu van je telefoon; waar dat niet kan, wordt hij gedownload als `q4-quest-<jaar>.png`.
- **Gevolgde badge:** op de cockpit staat nu één badge die je volgt, met een voortgangsbalk en hoeveel er nog resteert. Tik op het Badges-scherm op een badge en kies **Volgen**. Zonder keuze volgt de app automatisch de badge waar je het dichtst bij bent.
- **Maanreis** is nu een badge in de nieuwe categorie **Legendarisch** (384.400 km, 5.000 XP), met voortgang. De vaste maanreis-kaart op de cockpit is vervangen door de gevolgde badge.
- **Rangenoverzicht:** tik op je rang op de cockpit voor alle rangen met hun levels, XP-drempel en een eigen pixel-art icoon. Een nieuwe rang verschijnt voortaan ook in het reveal-scherm.
- Het instellingen-icoon is een strak pixel-art tandwiel.
- XP en levels worden automatisch herberekend (de Maanreis telt mee zodra je hem haalt).

## 1.0.0

Het jaaroverzicht, en daarmee is Q4 Quest compleet.

- **Jaaroverzicht:** een reeks kaarten die je kunt doorvegen, met de hoogtepunten van het jaar: totaal gereden km, beste dag, beste week, langste streak, laadsessies en geladen kWh, de verhouding AC/DC, je nieuwe badges, hoeveel levels je bent gestegen, en hoeveel van een rondje om de aarde je hebt gereden.
  - Beschikbaar vanaf 1 december. In december (en in januari voor het vorige jaar) staat er een melding op de cockpit. Eerdere jaren blijven terug te kijken via Historie → Jaaroverzichten.
  - Via Instellingen → **Voorbeeld jaaroverzicht** kun je het nu al bekijken met de data tot nu toe.
- **Mijlpalen geven XP:** mijlpaal-km ÷ 10 (1.000 km = 100 XP, Rondje aarde = 4.007 XP). Je XP en level worden automatisch herberekend; de "+XP" staat ook bij mijlpalen.
- **Voortgang bij badges:** vergrendelde telbare badges (mijlpalen, aantal laadsessies, streaks, km per maand/week, megawattuur) tonen een balkje met "huidig / doel".
- **Badgekaarten:** geen afbreking meer midden in een woord, en twee kolommen op smalle schermen.
- **Navigatie:** het Cockpit-icoon is nu een pixel-art stuur.

## 0.5.1

- Je bestaande records (beste dag, week en maand, langste streak, grootste ritblok en de laadrecords) verschijnen nu ook in het reveal-scherm. Had je 0.5.0 al geopend, dan komen ze bij de volgende keer openen alsnog voorbij. Badges, mijlpalen en levels die je al hebt gezien, komen niet opnieuw.
- Nieuw logo: dezelfde pixel-art-gamecontroller als het icoon, met "Q4 QUEST" ernaast.

## 0.5.0

Badges! En twee verbeteringen.

- **Badges:** 21 badges in de categorieën Rijden, Laden en Zuinigheid, plus de mijlpalen als badges.
  - Alles wordt met terugwerkende kracht berekend: de datum is het moment waarop je de badge voor het eerst verdiende, ook als dat vóór deze update was.
  - Het bonus-XP van badges telt mee voor je level (mijlpalen geven geen bonus-XP; de kilometers tellen al).
  - Nieuwe tab **Badges** met per categorie een raster: ontgrendeld in kleur met datum, vergrendeld als silhouet met een hint, en één verborgen badge.
  - Elke badge heeft een eigen pixel-art-icoon dat in de lichte en donkere modus werkt.
  - Laadbadges gebruiken de gecorrigeerde laadsessies. "Volle bak" is nu: gemiddeld 75 kW of meer in één sessie.
  - "Nachtuil" en "Vroege vogel" tellen alleen voor ritblokken met minstens twee metingen.
  - Badges die van een niet-ingestelde sensor afhangen, verschijnen niet.
- **Reveal-scherm:** bij het openen van de app zie je eerst wat er nieuw is (badges, mijlpalen, level-ups en nieuwe records), één voor één met een pixel-burst. Na 3 items kun je met "Toon alles" de rest in één lijst zien. Level-ups worden samengevoegd tot één melding. De eerste keer na deze update komt alles wat je al had verdiend op deze manier voorbij.
- De cockpit toont bij "Laatst ontgrendeld" je nieuwste badge met icoon, en bij het level hoeveel bonus-XP erin zit. De tijdlijn in Historie toont nu ook badges.
- **Kilometerteller in de lichte modus:** geen zwart vlak meer, maar een licht LCD-instrument met rode cijfers. De donkere modus is ongewijzigd.
- **Laadsessies:** een korte valse melding waarin het accupercentage daalt, wordt nu weggegooid vóór het samenvoegen. Zo kan zo'n melding het begin van een echte sessie niet meer naar voren halen. Alle sessies en badges worden automatisch opnieuw berekend.

## 0.4.1

Betrouwbaardere laadsessies en een lichte modus.

- **Laadsessies (bugfix):** de laadstatus en het laadvermogen gaven soms valse sessies (een kwartier "laden" op een vast vermogen terwijl het accupercentage daalde), en tijdens DC-laden bleef het vermogen soms op een te lage waarde hangen.
  - Een periode met status "laden" of vermogen boven 0 telt nu alleen als laadsessie als het accupercentage minstens 2 procentpunt stijgt. Periodes die minder dan 30 minuten uit elkaar liggen worden eerst samengevoegd. Omdat het accupercentage vaak later wordt bijgewerkt, telt de hoogste waarde tot 30 minuten na het einde mee.
  - De kWh-schatting is nu het verschil in accupercentage × accucapaciteit. Het gemeten vermogen wordt alleen nog gebruikt als er geen accupercentage-sensor is ingesteld.
  - In plaats van het piekvermogen toont de app nu het gemiddelde vermogen ("gem." = kWh ÷ duur), ook bij het record "Snelste laadsessie".
  - DC als de laadtype-sensor tijdens de sessie of tot 10 minuten erna "DC" meldt, of als het gemiddelde vermogen boven 22 kW ligt. Anders AC.
  - Alle bestaande sessies, totalen, records en de verbruiksschatting worden automatisch opnieuw berekend uit de opgeslagen metingen; je hoeft niets te doen.
- **Lichte modus:** kies in Instellingen → Weergave tussen Automatisch (volgt je apparaat), Licht en Donker. De keuze wordt in de database bewaard. De kilometerteller blijft altijd een donker instrument met rode cijfers; de grafieken kleuren mee.

## 0.4.0

Laden, en een paar verbeteringen in de Historie.

- Nieuw scherm **Laden** (alleen zichtbaar als een laadvermogen- of laadstatus-sensor is ingesteld):
  - Laadsessies worden herkend aan een laadvermogen boven 0 of de status "laden". Een onderbreking van maximaal 15 minuten hoort nog bij dezelfde sessie.
  - Per sessie: datum, AC/DC, geschatte kWh, accupercentage van → naar en piekvermogen. Het vermogen wordt in W of kW gelezen; de eenheid komt uit de sensor.
  - De kWh-schatting komt uit het gemeten vermogen (trapeziumregel). Bij minder dan 3 vermogensmetingen wordt het verschil in accupercentage × accucapaciteit gebruikt.
  - Zonder laadtype-sensor wordt AC/DC afgeleid uit het piekvermogen (gemarkeerd met een vraagteken).
  - Totalen (sessies, kWh, AC/DC) en een verbruiksschatting over de laatste 30 dagen. Die verschijnt pas vanaf 300 km en 3 sessies en heet altijd "schatting".
- Records in de Historie: snelste laadsessie (piek-kW) en meeste laadsessies in een maand.
- "Langste ritblok" heet nu "Grootste ritblok (indicatief)".
- Een ritblok met maar één meting toont "rond HH:MM" in plaats van een tijdvak.
- Grafiek: Week toont altijd 12 weken en Maand altijd 12 maanden, eindigend bij de huidige of gekozen periode. Periodes zonder data krijgen een staaf van 0; periodes van vóór de eerste meting zijn gedimd. De staven hebben een vaste breedte, zijn gelijkmatig verdeeld en raken nooit de rand.
- Nieuw icoon: een pixel-art gamecontroller. Het zijbalk-icoon is nu `mdi:gamepad-variant`.

## 0.3.0

Het Historie-scherm.

- Navigatie: onderaan op je telefoon, bovenaan op een groter scherm. Instellingen blijven achter het tandwiel.
- Staafgrafiek met gereden km per dag, week of maand. Tik of beweeg over een staaf voor de waarde, en blader met ‹ › terug in de tijd.
- Records: beste dag, beste week, beste maand, langste streak en langste ritblok. De laadrecords volgen met het Laden-scherm.
- Ritblokken: opeenvolgende kilometerstijgingen met minder dan 45 minuten ertussen. Als de parkeerrem-sensor is ingesteld, splitst het aanzetten van de parkeerrem ook een ritblok. Ritblokken zijn indicatief. De recentste ritblokken staan in een lijst.
- Tijdlijn met mijlpalen en level-ups, met terugwerkende kracht gedateerd. Wat je bij de eerste meting al had, staat samengevat als startpunt onderaan.

## 0.2.0

De cockpit en het verzamelen van gegevens.

- De app luistert live mee naar je sensoren in Home Assistant en slaat elke geldige wijziging op.
- Waarden als `unknown` en `unavailable` worden genegeerd. Een kilometerstand die lager is dan de vorige (of onmogelijk hoog springt) wordt gelogd en niet meegeteld. Mijlen worden omgerekend naar km.
- Na een herstart of verbroken verbinding haalt de app de gemiste periode op uit de historie van Home Assistant.
- Backfill: bij de eerste start haalt de app de langetermijnstatistieken van de kilometerstand en de volledige historie van alle sensoren op. Je kunt dit opnieuw starten via Instellingen.
- XP en levels: 1 XP per kilometer op de teller, met rangtitels van Leerling tot Orbitaal.
- Mijlpalen op de kilometerstand (van 1.000 km tot en met 100.000 km, daarna elke 25.000 km) en de Maanreis naar 384.400 km.
- Nieuw scherm **Cockpit**: kilometerteller in LCD-cijfers die kort doortelt, level en XP-balk, volgende mijlpaal, km vandaag/deze week/deze maand, streak, laatst gehaalde mijlpaal, en accu en actieradius als die sensoren zijn ingesteld.
- Een dagtotaal is de laatste stand van die dag min de laatste stand van de vorige dag met gegevens. Zo gaan er geen kilometers verloren als de auto weinig metingen doorgeeft.
- Nieuw scherm **Instellingen** (tandwiel): verbindingsstatus, sensoren met het aantal metingen, backfill opnieuw starten en export van je eigen gegevens als JSON.
- De cockpit ververst vanzelf zodra er nieuwe gegevens binnenkomen.

## 0.1.0

Eerste versie: het skelet.

- De add-on is te installeren en opent via de zijbalk (Ingress).
- Een "Hallo"-pagina laat zien of de verbinding met Home Assistant werkt, welke Home Assistant-versie en tijdzone er gevonden zijn en welke sensoren zijn ingesteld.
- Zonder kilometerstand-sensor verschijnt een instelscherm met uitleg.
- Alle sensoren stel je in via de add-on-opties.
- Mock-modus (`MOCK=1`): de app draait zonder Home Assistant met een paar maanden gegenereerde ritten en laadsessies.
- De database (`/data/q4quest.db`) wordt aangemaakt met genummerde migraties.
