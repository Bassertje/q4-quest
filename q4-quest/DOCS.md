# Q4 Quest

Een rustige maar verslavende game rond je elektrische auto. Gereden kilometers worden XP,
een wereldreis en badges. De add-on leest alleen gegevens uit Home Assistant en schrijft nooit iets terug.

## Installatie

1. Voeg deze repository toe in de Add-on Store (⋮ → Repositories).
2. Installeer **Q4 Quest**.
3. Vul op het tabblad **Configuratie** minimaal de kilometerstand-sensor in.
4. Start de add-on en open **Q4 Quest** in de zijbalk.

## Opties

| Optie | Verplicht | Uitleg |
|---|---|---|
| `odometer_entity` | ja | Sensor met de totale kilometerstand (km), bijv. `sensor.my_ev_odometer`. |
| `soc_entity` | nee | Accupercentage (%). |
| `charging_power_entity` | nee | Laadvermogen (W of kW; de eenheid wordt uit de sensor gelezen). |
| `charging_state_entity` | nee | Laadstatus (laden of niet). |
| `charging_type_entity` | nee | Laadtype, AC of DC. |
| `range_entity` | nee | Resterende actieradius (km). |
| `parking_brake_entity` | nee | Parkeerrem; helpt om ritten van elkaar te scheiden. |
| `temperature_entity` | nee | Buitentemperatuur (°C of °F). Zet de temperatuurfuncties aan. |
| `battery_kwh` | nee | Bruikbare accucapaciteit in kWh (standaard 77), voor kWh-schattingen. |
| `co2_petrol_kg_per_km` | nee | CO₂ van een benzineauto per km (standaard 0,18), voor de Groen-schatting. |
| `co2_grid_kg_per_kwh` | nee | CO₂ van stroom uit het net per kWh (standaard 0,33). |
| `petrol_l_per_100km` | nee | Verbruik van een vergelijkbare benzineauto (standaard 6,5 l/100 km). |

Optionele sensoren die je niet invult, worden overgeslagen; functies en badges die ervan
afhangen, verschijnen dan niet. Zonder kilometerstand-sensor toont de app een instelscherm.

Na het wijzigen van opties moet je de add-on herstarten.

## Gegevens en privacy

- Alle gegevens blijven lokaal, in `/data/q4quest.db` binnen de add-on. Ze worden meegenomen in
  Home Assistant-back-ups.
- Er wordt niets naar externe diensten gestuurd.

## Hoe het werkt

- **XP en levels:** je krijgt 1 XP per kilometer op de teller. Voor level *L* heb je in totaal
  50 × L × (L + 1) XP nodig. Per 5 levels krijg je een nieuwe rangtitel.
- **Wereldreis:** bestemmingen op de kilometerstand, elk met een kort verhaal: Kármánlijn (100 km),
  het ISS (408), 1.000 km, Rome (1.650), Route 66 (3.940), Over de plas (5.860), Trans-Siberië
  Express (9.289), Down Under (16.600), De Chinese Muur (21.196), Pan-Americana (30.000) en Rondje
  aarde (40.075). Daarna wacht de Maanreis (384.400 km). Volg een bestemming via de badge (Volgen) om
  hem op de cockpit te zien.
- **Dagtotaal:** de laatste kilometerstand van een dag min de laatste stand van de vorige dag met
  gegevens. Dagen, weken (maandag t/m zondag) en maanden volgen de tijdzone van Home Assistant.
- **Streak:** het aantal dagen op rij dat je minstens 1 km hebt gereden. Heb je vandaag nog niet
  gereden, dan telt de reeks tot en met gisteren nog mee.

- **Ritblok:** opeenvolgende stijgingen van de kilometerstand met minder dan 45 minuten ertussen.
  Met een parkeerrem-sensor splitst het aanzetten van de parkeerrem ook een ritblok. Een korte
  laadstop onderweg hoort dus bij hetzelfde ritblok. Ritblokken zijn indicatief, omdat de auto de
  kilometerstand niet realtime doorgeeft.
- **Records:** beste dag, week en maand, langste streak, grootste ritblok (indicatief), snelste
  laadsessie (gemiddeld vermogen) en meeste laadsessies in een maand.
- **Tijdlijn:** badges, bestemmingen en level-ups, gedateerd op het moment dat ze voor het eerst werden gehaald.

## Badges

Op de tab **Badges** zie je alle badges per categorie: Rijden, Laden, Zuinigheid, Wereldreis en Legendarisch.

- Badges worden met terugwerkende kracht berekend uit je opgeslagen gegevens. De datum is het moment
  waarop je de badge voor het eerst verdiende.
- Het bonus-XP van een badge telt mee voor je level. Een Wereldreis-bestemming geeft km ÷ 10 XP
  (Kármánlijn = 10 XP, 1.000 km = 100 XP, Rondje aarde = 4.007 XP).
- Bij telbare badges die je nog niet hebt (Wereldreis, Maanreis, aantal laadsessies, streaks, km per maand of
  week, megawattuur) zie je hoe ver je bent.
- Vergrendelde badges tonen een silhouet met een hint. Eén badge is verborgen en verschijnt pas als je
  hem hebt.
- Badges die een niet-ingestelde sensor nodig hebben (bijvoorbeeld laadbadges zonder laadsensoren),
  worden niet getoond.
- "Nachtuil" en "Vroege vogel" tellen alleen voor ritblokken met minstens twee metingen van de
  kilometerstand.

**Volgen:** tik op een badge met voortgang en kies **Volgen**; die badge staat dan op je cockpit. Zonder
keuze volgt de app automatisch de badge waar je het dichtst bij bent. De **Maanreis** (384.400 km) is
een legendarische badge van 5.000 XP.

**Rangen:** tik op je rang op de cockpit voor een overzicht van alle rangen.

Bij het openen van de app verschijnt eerst wat er nieuw is: badges, bestemmingen, level-ups, nieuwe rangen en nieuwe
records, één voor één. Na drie items kun je met **Toon alles** de rest in één keer zien.

## Weekuitdaging en weekterugblik

Elke week (vanaf maandag) krijg je één uitdaging, bijvoorbeeld een aantal km of rijdagen, hooguit een
aantal keer laden, of zuinig rijden. Het doel is gebaseerd op je laatste vier weken. Haal je hem, dan
krijg je 100 bonus-XP. De uitdaging van deze week staat op de cockpit, eerdere uitdagingen in Historie.
De eerste keer dat je de app in een nieuwe week opent, zie je een korte terugblik op de vorige week.

## Temperatuur

Met `temperature_entity` zie je de temperatuur bij je ritten en per dag, en in Historie het verbruik
per maand naast de gemiddelde temperatuur. Daarnaast zijn er twee winterbadges.

## Groen

Op het Laden-scherm staat een schatting van de CO₂ die je bespaart ten opzichte van een benzineauto
(km × CO₂ per km min verbruikte kWh × CO₂ per kWh), de liters benzine die je niet verbrandt, en het aantal
bomen dat dezelfde hoeveelheid CO₂ in een jaar opneemt (20 kg per boom). Deze cijfers volgen de periode die je
bovenaan kiest (week, maand, jaar of alles) en gebruiken dezelfde verbruikte energie als het verbruik.
De balk naar de volgende Groen-badge toont altijd je totaal.

## Evenementen: de Winterrit

Van 6 december tot en met 1 januari loopt elk jaar de **Winterrit**:

- In december 2026 vervangen vier thema-uitdagingen de gewone weekuitdagingen (150 XP per stuk).
- Zeven evenement-badges met het jaartal erin, alleen tijdens de Winterrit te halen, in de categorie
  **Evenementen**.
- Een **adventskalender** op de cockpit: open elke dag (6–31 december) het deurtje van vandaag voor een
  weetje en 10 XP. Een gemist deurtje kun je later nog openen voor het weetje, maar zonder XP.
- Versiering (sneeuw, lampjes, een kerstmutsje en vuurwerk op 1 januari). Zet die uit met
  **Instellingen → Evenementen → Feestmodus**; uitdagingen en badges werken dan gewoon door.
- Met **Voorbeeld Winterrit** zie je het alvast, zonder dat er iets wordt opgeslagen.

## Jaaroverzicht

Vanaf eerste kerstdag (25 december) staat je jaaroverzicht klaar, en de cockpit wijst je er tot en met 7 januari op. Zolang het jaar loopt, wordt het overzicht steeds bijgewerkt met je ritten tot vandaag. Het is een reeks kaarten die je kunt doorvegen met de
hoogtepunten van het jaar (gereden km, beste dag en week, langste streak, laden, nieuwe badges,
level-groei en de vergelijking met een rondje om de aarde). Eerdere jaren vind je terug onder
**Historie → Jaaroverzichten**. Wil je het eerder zien, gebruik dan **Instellingen → Voorbeeld
jaaroverzicht**.

De laatste kaart is een **deelkaart**: een afbeelding met je jaarcijfers en badges, zonder
kilometerstand van de auto en zonder datums of tijden. Met **Delen** open je het deelmenu van je
telefoon; anders wordt de afbeelding gedownload.

## Op één lading

Op de Laden-pagina kies je in de Sessies-kaart **Op één lading**: alles wat je reed tussen twee keer laden.
Per lading zie je de gereden km, het accupercentage van/naar, de duur en de gemiddelde buitentemperatuur.
Het **geschatte bereik op een volle accu** (km ÷ gebruikte procenten × 100) maakt ladingen vergelijkbaar,
ook als je niet van 100 naar 0 rijdt; het wordt berekend vanaf 10% accugebruik. Met een temperatuursensor
laat de grafiek *Bereik vs. temperatuur* zien hoeveel bereik je bij kou inlevert. De bijbehorende badges en
weekuitdagingen belonen ver en zuinig rijden, niet het leegrijden van de accu.

## Laadbingo

Met een accupercentage-sensor speel je **Laadbingo**: elke laadsessie stempelt het (afgeronde) percentage
waarop hij begon af op een kaart van 1 tot 99, met een gratis ★ op het laatste vakje. Een volle rij,
kolom of diagonaal is 150 XP, een volle kaart 1.000 XP; daarna begint een nieuwe kaart. De kaart staat
op de Laden-pagina (tik op de tegel voor de hele kaart). Ook eerdere laadsessies tellen mee.

## Laden

Het scherm **Laden** verschijnt als je een sensor voor het laadvermogen of de laadstatus hebt ingesteld.

- **Laadsessie:** een periode met status "laden" of laadvermogen boven 0 is een kandidaat. Kandidaten
  die minder dan 30 minuten uit elkaar liggen worden samengevoegd. Een kandidaat telt alleen als het
  accupercentage minstens 2 procentpunt stijgt (de laatste waarde vóór de start vergeleken met de
  hoogste waarde tot 30 minuten na het einde). Kandidaten waarin het accupercentage daalt, worden
  vóór het samenvoegen weggegooid. Zo vallen valse meldingen weg. Zonder
  accupercentage-sensor telt elke kandidaat. Als statuswaarde voor laden worden onder meer
  `charging`, `laden` en `on` herkend.
- **kWh-schatting:** de stijging van het accupercentage × `battery_kwh`. Alleen zonder
  accupercentage-sensor wordt het gemeten vermogen opgeteld (trapeziumregel); de eenheid (W of kW)
  komt uit de sensor.
- **Gemiddeld vermogen ("gem."):** kWh gedeeld door de duur van de sessie.
- **AC/DC:** DC als de laadtype-sensor tijdens de sessie of tot 10 minuten erna "DC" meldt, of als het
  gemiddelde vermogen boven 22 kW ligt. Anders AC.
- **Verbruiksschatting:** verbruikte energie gedeeld door gereden km over de periode die je op het
  Laden-scherm kiest (week, maand, jaar of alles). Verbruikte energie = geladen kWh +
  (accupercentage aan het begin − aan het eind) × `battery_kwh`. De periode begint nooit vóór je
  eerste meting van kilometerstand én accu, en het verbruik wordt getoond vanaf 100 km in de
  periode. Het blijft een schatting.

## Backfill

Bij de eerste start haalt de app de geschiedenis op uit Home Assistant: de langetermijnstatistieken
van de kilometerstand (per uur) en de gedetailleerde historie van alle ingestelde sensoren, zo ver als
de recorder teruggaat. Via **Instellingen → Backfill opnieuw starten** kun je dit later herhalen;
bestaande gegevens blijven bewaard en dubbele metingen worden overgeslagen.

## Weergave

Onder **Instellingen → Weergave** kies je Automatisch (volgt de licht/donker-instelling van je
apparaat), Licht of Donker. De keuze wordt in de database van de add-on bewaard.


Onder **Instellingen → Navigatie** kies je waar de navigatie staat: Boven (standaard), Onder, of
Automatisch (onderaan in de Home Assistant-app, bovenaan in de browser).
## Export

Via **Instellingen → Exporteren** download je al je opgeslagen metingen als JSON-bestand.
