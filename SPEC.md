# SPEC — Q4 Quest

Een rustige maar verslavende game rond je elektrische auto: kilometers worden XP, een wereldreis en badges. Eén gebruiker, geen pushmeldingen. Wat nieuw is, valt direct op zodra je de app opent.

---

## 1. Platform

- **Home Assistant add-on**, geopend via Ingress (zijbalk-paneel, icoon `mdi:car-electric`, titel "Q4 Quest").
- `config.yaml`: `ingress: true`, `homeassistant_api: true`, `arch: [aarch64, amd64]`, `init: false`.
- HA-toegang via `ws://supervisor/core/websocket` en `http://supervisor/core/api` met `SUPERVISOR_TOKEN`.
- Lokaal ontwikkelen: `HA_URL` en `HA_TOKEN` uit `.env` (gitignored), of `MOCK=1`.
- Database: SQLite in `/data/q4quest.db`.
- De tijdzone wordt uit de HA-config gelezen (`get_config`). Dagen, weken en maanden worden in die tijdzone berekend.

### Add-on-opties (ingevuld door de gebruiker in HA, nooit in de repo)

| Optie | Type | Verplicht | Gebruik |
|---|---|---|---|
| `odometer_entity` | entity | ja | kilometerstand |
| `soc_entity` | entity | nee | accupercentage |
| `charging_power_entity` | entity | nee | laadvermogen (lees de eenheid uit de attributen: W of kW) |
| `charging_state_entity` | entity | nee | laadstatus |
| `charging_type_entity` | entity | nee | AC/DC |
| `range_entity` | entity | nee | actieradius |
| `parking_brake_entity` | entity | nee | hulp bij het afbakenen van ritten |
| `temperature_entity` | entity | nee | buitentemperatuur (°C of °F; opgeslagen in °C) |
| `battery_kwh` | float | nee, standaard 77 | bruikbare accucapaciteit, voor kWh-schattingen |
| `co2_petrol_kg_per_km` | float | nee, standaard 0.18 | CO₂ van een benzineauto per km |
| `co2_grid_kg_per_kwh` | float | nee, standaard 0.33 | CO₂ van stroom uit het net per kWh |
| `petrol_l_per_100km` | float | nee, standaard 6.5 | verbruik van een vergelijkbare benzineauto |

Defaults zijn leeg. Zonder `odometer_entity` toont de app een vriendelijk instelscherm met uitleg.

Functies die afhangen van een optionele sensor die niet is ingesteld, worden verborgen. Badges die daarvan afhangen, verschijnen niet.

---

## 2. Data

### Collectie
- Abonneer op `state_changed` voor de ingestelde entities. Sla elke geldige wijziging op als `readings(entity_key, ts, value, attrs_json)`.
- Negeer `unknown` en `unavailable`. Negeer een odometerwaarde die **lager** is dan de vorige: log hem, maar tel hem niet mee.
- Bij een herstart of herverbinding: haal de gemiste periode op via de history-API en ga verder. Gebruik reconnect met backoff.
- De verbinding bewaakt zichzelf: een verbindingspoging die binnen 30 seconden niet tot een geslaagde aanmelding komt (bijv. terwijl HA herstart), wordt afgebroken en opnieuw geprobeerd. Een actieve verbinding stuurt elke minuut een `ping`; komt er binnen 20 seconden geen `pong`, dan wordt de verbinding verbroken en opnieuw opgebouwd (met het ophalen van de gemiste periode).

### Backfill (eenmalig, en opnieuw te starten vanuit een instellingenpagina)
1. Haal long-term statistics op (`recorder/statistics_during_period`, per uur) voor de odometer, als die bestaan.
2. Haal ruwe historie op (`history/history_during_period`) voor alle ingestelde entities, zo ver als de recorder teruggaat.
3. Na de backfill worden alle afgeleide tabellen en badges opnieuw berekend.

### Afgeleide gegevens (pure functies, getest)
Afgeleide gegevens worden altijd uit de opgeslagen ruwe metingen berekend. Na een update van de add-on (bijv. een gewijzigde definitie van een laadsessie) worden alle afgeleide gegevens, sessies en badges dus opnieuw berekend; ontgrendeldata volgen uit de nieuwe berekening.

- **Dagtotaal:** de laatste odometerstand van de dag minus de laatste stand van de vorige dag met data (voor de allereerste dag: max − min). Dit is de primaire maat; OEM-data is niet realtime en komt soms pas na een rit binnen.
- **Ritblok:** opeenvolgende odometerstijgingen met minder dan 45 minuten ertussen. Gebruik de parkeerrem-sensor als extra scheidingssignaal als die is ingesteld. Ritblokken zijn indicatief.
- **Laadsessie:**
  - Kandidaat: een periode met status "laden" of laadvermogen > 0. Kandidaten waarin de SoC daalt (een SoC-meting lager dan de laatste SoC vóór de start), worden eerst weggegooid, zodat een vals-positieve blip het begin van een echte sessie niet naar voren haalt. De overgebleven kandidaten die minder dan 30 minuten uit elkaar liggen, worden daarna samengevoegd.
  - Een kandidaat is alleen een echte laadsessie als de SoC met **≥ 2 procentpunt** stijgt. Vergelijk daarvoor de laatste SoC vóór de start met de hoogste SoC tot 30 minuten na het einde (SoC-updates lopen achter). Zo vallen vals-positieve meldingen af (bijv. ±15 min "laden" op een vast vermogen terwijl de SoC daalt). Zonder SoC-sensor telt elke kandidaat.
  - Per sessie: start, eind, type (AC/DC), SoC begin en eind, geschatte kWh en gemiddeld vermogen.
  - Geschatte kWh: ΔSoC / 100 × `battery_kwh`. Het gemeten vermogen is onbetrouwbaar (het kan bijvoorbeeld tijdens DC-laden op een te lage waarde blijven hangen); vermogensintegratie (trapeziumregel) wordt alleen gebruikt als er geen SoC-sensor is ingesteld.
  - Gemiddeld vermogen ("gem."): kWh ÷ duur.
  - Type: DC als de laadtype-sensor tijdens de sessie of tot 10 minuten erna "dc" meldt, óf als het gemiddelde vermogen > 22 kW is. Anders AC.
- **Verbruikte energie** over een periode = geladen kWh in die periode (sessies die in de periode eindigden) + (SoC aan het begin − SoC aan het eind) / 100 × `battery_kwh`. SoC aan het begin = laatste meting op of vóór de start; SoC aan het eind = laatste meting vóór het einde. Zonder SoC-sensor telt alleen de geladen kWh.
- **Verbruik** = verbruikte energie ÷ gereden km in dezelfde periode (km = laatste kilometerstand vóór het einde − stand op of vóór de start). Een periode begint nooit vóór het eerste moment waarop zowel odometer- als SoC-data beschikbaar zijn.
- **Verbruiksschatting (Laden-scherm):** bovenstaande methode over de gekozen periode (week, maand, jaar of all-time; een lopende periode tot nu). Bij minder dan 100 km in de periode: "–" met "te weinig data". Dat het een schatting is, staat in de ⓘ-uitleg.
- Dezelfde methode geldt voor de weekschattingen (badges Zuinige week en Winterhard, de verbruiksuitdaging), de maandgrafiek verbruik/temperatuur en de stroomuitstoot in Groen.

---

## 3. Game-mechaniek

### XP en levels
- 1 XP per km op de teller (XP = totale kilometerstand), plus het bonus-XP van elke badge.
- De cumulatieve XP die nodig is voor level *L* is `50 × L × (L + 1)` (level 1 = 100 XP, level 10 = 5.500, level 20 = 21.000).
- Rangtitels per 5 levels:
  - Leerling (1–4), Pendelaar (5–9), Wegvreter (10–14), Kilometervreter (15–19), Snelwegridder (20–24), Asfaltlegende (25–29), Orbitaal (30+).

### Wereldreis (op kilometerstand)
De categorie **Wereldreis** vervangt de vroegere kale mijlpalen. Elke bestemming is een badge die je haalt zodra de kilometerstand de afstand bereikt. XP = km ÷ 10 (naar beneden afgerond). Het verhaal (één zin) staat bij de badge, in de detailweergave, als hint bij een vergrendelde badge en in het reveal-scherm. Elke bestemming heeft een eigen pixel-art icoon (geen logo's of merkafbeeldingen).

| km | id | Naam | Verhaal | Icoon |
|---|---|---|---|---|
| 100 | karman | Kármánlijn | Recht omhoog was je nu in de ruimte. | raket |
| 408 | iss | Aanmeren bij het ISS | Zo hoog cirkelt het ruimtestation boven ons. | ruimtestation |
| 1.000 | milestone_1000 | 1.000 km | Je eerste duizend kilometer. | vlag |
| 1.650 | rome | Alle wegen leiden naar Rome | Net zo ver als van Amsterdam naar Rome over de weg. | zuil |
| 3.940 | route66 | Route 66 | Chicago naar Santa Monica, van begin tot eind. | verkeersbord "66" |
| 5.860 | atlantic | Over de plas | Hemelsbreed van Amsterdam naar New York. | golven |
| 9.289 | transsib | Trans-Siberië Express | Moskou naar Vladivostok, de langste treinreis ter wereld. | trein |
| 16.600 | downunder | Down Under | Hemelsbreed van Amsterdam naar Sydney. | kangoeroe |
| 21.196 | greatwall | De Chinese Muur | Alle delen van de muur achter elkaar gelegd. | muur |
| 30.000 | panam | Pan-Americana | Van Alaska tot Vuurland. | bergen |
| 40.075 | milestone_40075 | Rondje aarde | Eén keer rond de evenaar. | wereldbol |

- De **Maanreis** (384.400 km) blijft een badge in de categorie "Legendarisch".
- Migratie (1.2.0): de kale mijlpalen (2.500 t/m 100.000 km en de doorlopende per 25.000 km) zijn verwijderd, inclusief hun seen-vlaggen en een eventuele keuze om er een te volgen (dan valt de app terug op de automatische keuze). 1.000 km en Rondje aarde behouden hun id, datum en seen-status. De nieuwe bestemmingen worden met terugwerkende kracht berekend en verschijnen in het reveal-scherm.

### Badges
Badges worden gedefinieerd als **data** (een array met `id`, `naam`, `beschrijving`, `hint`, `categorie`, `xp`, `vereist` (benodigde sensoren) en `check(context)`). Zo zijn ze makkelijk uit te breiden.

Een badge wordt **met terugwerkende kracht** berekend. **Badges worden nooit afgepakt:** gehaalde badges worden vastgelegd (tabel `earned_badges`); bevestigt een latere berekening (bijv. na een gewijzigde verbruiksmethode) een badge niet meer, dan blijft hij staan met zijn vastgelegde datum. Bij de overstap (1.4.0) gelden badges die al in een reveal gezien zijn als gehaald. De ontgrendeldatum is het moment waarop de voorwaarde voor het eerst werd gehaald, niet het moment van berekenen. `check(context)` geeft dat moment terug (of niets). Het bonus-XP van een badge telt mee voor het level vanaf de ontgrendeldatum.

Uitwerking van "het eerste moment":
- Afstandsbadges (dag, week, maand, weekend): de odometermeting waarmee de afstand binnen die periode werd gehaald.
- Streaks: de meting waarmee op de laatste dag van de reeks 1 km werd gehaald.
- `rest_day`: middernacht na de 7e volledige dag zonder te rijden.
- `night_owl`/`early_bird`: de tweede meting van het ritblok (pas dan telt het ritblok, zie hieronder).
- Laadbadges: het einde van de sessie die de voorwaarde haalt. Lopende sessies tellen nog niet mee. `full_tank`: SoC aan het einde ≥ 100%. `running_on_fumes`: de eerste SoC-meting ≤ 10%.
- `eco_week`: alleen afgeronde ISO-weken met minstens één laadsessie; ontgrendeld op middernacht na die week.

**Rijden**

| id | Naam | Voorwaarde | XP |
|---|---|---|---|
| first_100_day | Lekker op weg | ≥ 100 km op één dag | 50 |
| day_300 | Lange adem | ≥ 300 km op één dag | 150 |
| day_500 | IJzeren zitvlees | ≥ 500 km op één dag | 300 |
| streak_7 | Gewoontedier | 7 dagen op rij ≥ 1 km | 100 |
| streak_30 | Onstuitbaar | 30 dagen op rij ≥ 1 km | 400 |
| month_1000 | Maandmonster | ≥ 1.000 km in een kalendermaand | 200 |
| week_1000 | Week van de weg | ≥ 1.000 km in een kalenderweek | 300 |
| weekend_warrior | Weekendkrijger | ≥ 200 km in één weekend (za+zo) | 100 |
| night_owl | Nachtuil | een ritblok dat start tussen 00:00 en 04:00 | 75 |
| early_bird | Vroege vogel | een ritblok dat start tussen 05:00 en 06:00 | 75 |
| rest_day | Rustdag | 7 dagen zonder te rijden (verborgen badge) | 25 |

Badges die op tijdstip gebaseerd zijn (`night_owl`, `early_bird`) tellen alleen voor ritblokken met minstens twee odometer-metingen. Een ritblok met één meting (begin = eind) zegt te weinig over het werkelijke vertrektijdstip.

**Rijden – op één lading** (laad- en SoC-sensor nodig, met voortgang)

| id | Naam | Voorwaarde | XP |
|---|---|---|---|
| cycle_300 | Lange adem | 300 km op één lading (ook de lopende) | 100 |
| cycle_500 | Marathonlading | 500 km op één lading (ook de lopende) | 250 |

**Laden** (alleen als de sensoren zijn ingesteld)

| id | Naam | Voorwaarde | XP |
|---|---|---|---|
| first_charge | Eerste prik | eerste laadsessie | 25 |
| first_dc | Snelle jongen | eerste DC-sessie | 50 |
| charges_10 / _50 / _100 | Stekkervaste I/II/III | 10/50/100 sessies | 50/150/300 |
| full_tank | Tot de nok | sessie eindigt op 100% | 50 |
| running_on_fumes | Op de valreep | SoC ≤ 10% gemeten | 75 |
| dc_150 | Volle bak | gemiddeld ≥ 75 kW in één sessie | 100 |
| mwh_1 | Eerste megawattuur | cumulatief ≥ 1.000 kWh geladen | 250 |
| week_cycle | Eén keer per week | 7 dagen gereden zonder te laden, minstens 150 km (lopende lading telt mee) | 75 |
| wise_charger | Wijze lader (verborgen) | 10 afgeronde ladingen op rij nooit onder de 20% (laagste gemeten SoC) | 150 |

**Zuinigheid** (indicatief)

| id | Naam | Voorwaarde | XP |
|---|---|---|---|
| eco_week | Zuinige week | weekschatting ≤ 17 kWh/100 km bij ≥ 150 km | 100 |
| eco_cycle | Zuinige lading | een afgeronde lading met ≥ 30% gebruikt en een geschat bereik ≥ 115% van het gemiddelde van je eerdere ladingen (minstens 3) | 100 |

**Rijden – temperatuur** (alleen met `temperature_entity`)

| id | Naam | Voorwaarde | XP |
|---|---|---|---|
| ice_cold | IJskoud | ritblok gestart bij < 0 °C, met minstens twee odometer-metingen | 75 |
| winter_king | Winterkoning | een afgeronde lading van ≥ 250 km bij gemiddeld < 5 °C (ook laad- en SoC-sensor nodig) | 150 |
| winter_hard | Winterhard | afgeronde week met gemiddeld < 5 °C en verbruiksschatting < 20 kWh/100 km bij ≥ 150 km (ook laadsensoren nodig) | 150 |

**Groen** (schattingen; zie Groen hieronder)

| id | Naam | Voorwaarde | XP |
|---|---|---|---|
| green_start | Groene start | 100 kg CO₂ bespaard (laadsensoren nodig) | 50 |
| first_ton | Eerste ton | 1.000 kg CO₂ bespaard (laadsensoren nodig) | 200 |
| climate_champion | Klimaatkampioen | 5.000 kg CO₂ bespaard (laadsensoren nodig) | 500 |
| never_refuel | Nooit meer tanken | 1.000 liter benzine niet verbrand | 250 |

**Uitdagingen**

| id | Naam | Voorwaarde | XP |
|---|---|---|---|
| challenger | Uitdager | 10 weekuitdagingen gehaald | 150 |
| persistent | Doorzetter | 25 weekuitdagingen gehaald | 300 |
| challenge_year | Een jaar vol uitdagingen | 52 weekuitdagingen gehaald | 600 |

Alle nieuwe badges hebben een eigen pixel-art icoon en worden met terugwerkende kracht berekend. Badges met voortgang (Groen, Uitdagingen) zijn te volgen; IJskoud en Winterhard zijn ja/nee-badges zonder meetbare voortgang.

**Legendarisch**

| id | Naam | Voorwaarde | XP |
|---|---|---|---|
| moon_trip | Maanreis | kilometerstand ≥ 384.400 km (de afstand tot de maan), met voortgang | 5.000 |

### Temperatuur (alleen met `temperature_entity`)
- De temperatuur wordt meegelezen zoals de andere sensoren (ook in de backfill) en opgeslagen in °C.
- Elk ritblok krijgt de temperatuur bij de start (de laatste meting vóór de start, mits niet ouder dan 3 uur). Elke dag krijgt het daggemiddelde (gemiddelde van de metingen van die dag).
- Historie toont de temperatuur bij de recente ritblokken en in de daggrafiek, en een grafiek met verbruik per maand (staven) en de gemiddelde temperatuur (lijn). Het maandverbruik is een schatting en wordt pas getoond vanaf 100 km in die maand.

### Groen
- CO₂ bespaard = km × `co2_petrol_kg_per_km` − verbruikte energie (zie Data) × `co2_grid_kg_per_kwh`; nooit negatief getoond. Zonder laadsensoren wordt geen CO₂ getoond.
- Liters niet verbrand = km × `petrol_l_per_100km` / 100.
- Bomen = CO₂ ÷ 20 kg (wat één boom per jaar opneemt).
- De km zijn de gemeten km (som van de dagtotalen), niet de totale kilometerstand.
- Getoond op het Laden-scherm (met "schatting"), in een slide van het jaaroverzicht en op de deelkaart. De bomen heten overal "Gelijk aan": waarde "X bomen", subtekst "die een jaar lang CO₂ opnemen".

### Op één lading
Alles wat je rijdt **tussen het einde van een laadsessie en de start van de volgende** heet een *lading*. Pure logica in `game/src/cycles.ts`, afgeleid uit de metingen (dus met terugwerkende kracht). Alleen met laadsensoren én een accupercentage-sensor.
- **km** = kilometerstand bij de start van de volgende sessie − kilometerstand bij het einde van de vorige.
- **Accu gebruikt** = eind-% van de vorige sessie − start-% van de volgende (bijv. 80% → 22% = 58%).
- **Geschat bereik op een volle accu** = km ÷ gebruikte % × 100; **verbruik** = gebruikte % × `battery_kwh` ÷ km; **per 10% accu** = bereik ÷ 10.
- **Temperatuur** = gemiddelde buitentemperatuur bij de start van de ritblokken die met de lading overlappen, gewogen naar hun km (alleen met `temperature_entity`).
- Ook de duur, het aantal ritblokken en de laagste gemeten SoC worden bijgehouden.
- De lading sinds de laatste keer laden is **lopend** (tot nu). Loopt er een laadsessie, dan is er geen lopende lading. De tijd vóór de eerste laadsessie telt niet (de start-SoC is onbekend).
- Bij minder dan **10% accugebruik** is het bereik te onzeker: de lading wordt getoond, maar zonder bereik/verbruik, en telt niet mee voor records, de grafiek en de badges die het bereik gebruiken.
- **Uitgangspunt:** we belonen ver komen en zuinig rijden per procent, **niet** het leegrijden van de accu (slecht voor de accu). Er zijn daarom geen badges of uitdagingen voor een lage eind-SoC; "Wijze lader" beloont juist het omgekeerde.
- **Records** (Historie): Langste op één lading (km), Beste bereik (geschat) en Verste lading bij vorst (gemiddeld < 0 °C). De lopende lading telt niet mee.

### Weekuitdaging
- Elke week (maandag 00:00 in de HA-tijdzone) wordt één uitdaging gekozen. De keuze gebeurt de eerste keer dat de app in die week rekent, met alleen de gegevens van vóór die maandag; een week waarin de app niet draait, krijgt geen uitdaging. Bij de eerste start na de update krijgt de lopende week meteen een uitdaging.
- Pool (laaduitdagingen alleen met laadsensoren):
  - **km** – rij deze week minstens X km. Doel = gemiddelde van de laatste 4 volledige weken × 1,1, afgerond op 10 (minimaal 50). Startwaarde 200 km.
  - **days** – rij op minstens X dagen. Doel = afgerond gemiddelde + 1 (tussen 2 en 7). Startwaarde 4.
  - **max_charges** – laad hooguit X keer. Doel = gemiddelde × 0,9, naar beneden (minimaal 1). Startwaarde 3.
  - **consumption** – verbruiksschatting ≤ X kWh/100 km bij minstens 100 km. Doel = gemiddelde × 0,95. Startwaarde 18.
  - **cycle_km** "Op één lading" – rij deze week minstens X km op één lading (alleen met SoC-sensor). Per lading telt de afstand vanaf het latere van de start van de lading en maandag 00:00; gehaald zodra een lading het doel haalt. Doel = gemiddelde van de beste week-lading × 1,1, afgerond op 10 (minimaal 50). Startwaarde 150.
  - **cycle_range** "Bereikjager" – haal deze week op een lading een geschat bereik van ≥ X km (alleen met SoC-sensor). Telt voor afgeronde ladingen die deze week eindigen (minstens 10% gebruikt); gehaald op het einde van die lading. Doel = gemiddeld bereik van de laatste 4 weken × 1,05, afgerond op 10, zodat het doel met het seizoen meegaat. Startwaarde 350.
- Zonder 4 volledige weken meting worden de startwaarden gebruikt. Het type wordt deterministisch per week gekozen en is nooit hetzelfde als vorige week.
- km- en dagen-uitdagingen zijn gehaald zodra het doel bereikt is; laad- en verbruiksuitdagingen worden aan het eind van de week beoordeeld. Gehaald = 100 bonus-XP (telt mee voor het level) en een item in het reveal-scherm. Niet gehaald aan het eind van de week = gemist.
- Uitdagingen en resultaten staan in de database (tabel `challenges`) en blijven als geschiedenis zichtbaar in Historie. De cockpit toont de uitdaging van deze week met doel, voortgang en resterende dagen.

### Weekterugblik
- Bij de eerste keer openen in een nieuwe week verschijnt vóór de reveal-items één kaart "Vorige week": gereden km, aantal laadsessies (met laadsensoren) en het meest opvallende feit. Volgorde: een nieuw record dat vorige week is gezet > de weekuitdaging (gehaald of gemist) > de beste dag van de week. De kaart heeft een eigen seen-vlag per week en verschijnt pas als er een volledige week meting achter ligt.

### Gevolgde badge
- Op de cockpit staat één **gevolgde badge** in de rechterhelft van de Badges-kaart: icoon met voortgangsring, naam en wat er nog resteert. Een tik opent die badge op het Badges-scherm.
- Op het Badges-scherm opent een tik op een badge een detailweergave met de knop **Volgen**. De keuze wordt in de database opgeslagen.
- Alleen badges met meetbare voortgang zijn te volgen, en geen verborgen badges.
- Zonder keuze, of als de gevolgde badge gehaald is, kiest de app automatisch de niet-gehaalde badge met het hoogste voortgangspercentage (bij gelijke stand: de kleinste rest).

### Records
Beste dag, beste week, beste maand, langste streak, langste ritblok, snelste laadsessie (gem. kW) en meeste laadsessies in een maand.

### "Nieuw"-moment
- Elke badge (inclusief Wereldreis-bestemmingen), level-up, nieuwe rang en elk nieuw record heeft een `seen`-vlag.
- Bij het openen van de app verschijnt eerst een **reveal-scherm**: niet-geziene items één voor één (oudste eerst), met een korte retro-animatie (pixel-burst, geen geluid). Elk item wordt als gezien gemarkeerd zodra je verder gaat; dat opslaan gebeurt op de achtergrond (in volgorde), zodat het volgende item meteen verschijnt. Bij het openen wacht de pagina op de reveal-check: zijn er nieuwe items, dan komt het reveal-scherm eerst en wordt de pagina pas daarna opgebouwd (zonder antwoord binnen 2,5 s verschijnt de pagina toch). Verder gaan kan met de knop "Verder", door naar links te vegen of met de pijltjestoets →; naar rechts vegen (of ←) gaat terug naar het vorige item. Tijdens het vegen volgt de kaart de vinger een stukje; een korte of vooral verticale beweging telt niet (verticaal scrollen blijft werken). Zolang er nog items volgen, staat bij de teller "· veeg voor de volgende".
- Na 3 items verschijnt een knop **"Toon alles"**: de overige items staan dan in één lijst en worden met "Klaar" allemaal als gezien gemarkeerd. Zo wordt een grote inhaalslag (bijv. de eerste keer na de badge-update) geen reeks van 20 losse schermen.
- Level-ups worden samengevoegd tot één item: het hoogste nieuwe level, met het aantal gestegen levels.
- Een gehaalde weekuitdaging is een eigen item ("Uitdaging gehaald", +100 XP). De weekterugblik staat altijd vooraan.
- Een nieuwe rang is een eigen item ("Nieuwe rang", met het pixel-art icoon van die rang). Zijn er meerdere nieuwe rangen tegelijk, dan verschijnt alleen de hoogste.
- Ook records die al bestonden vóór de eerste reveal, verschijnen daarin (net als badges, bestemmingen en level-ups). Daarna verschijnt een record alleen opnieuw als het wordt verbeterd in een andere periode of rit.
- Daarbuiten is alles rustig: geen meldingen.

---

## 4. Evenementen

Evenementen zijn tijdelijke thema's met eigen weekuitdagingen, badges en versiering. Ze zijn **data**, geen losse code: een evenement heeft een id, naam, start, eind (inclusief, in de HA-tijdzone), thema-uitdagingen, badges en een UI-thema. Pure logica en datumgrenzen staan in `game/src/events.ts`.

### Werking
- Een evenement is automatisch actief binnen zijn periode en daarbuiten uit. Alle grenzen gelden in de tijdzone van HA (lokale middernacht), niet in UTC.
- **Instellingen → Evenementen:**
  - **Feestmodus** aan/uit (standaard aan, `setting.festive_mode`). Uit = geen versiering; uitdagingen, badges en de adventskalender werken gewoon.
  - Knop **"Voorbeeld Winterrit"**: toont tijdelijk de versiering, de adventskalender en een voorbeeld-reveal (sneeuwvlokken, een voorbeeldbadge en het nieuwjaarsvuurwerk). Er wordt niets opgeslagen en er worden geen XP of badges toegekend; een balk bovenaan ("Voorbeeld Winterrit · er wordt niets opgeslagen") met **Stoppen** beëindigt het voorbeeld (herladen ook). Buiten december doet de kalender in het voorbeeld alsof het 13 december is.
- **Evenement-badges** krijgen het jaartal in id en naam (bijv. `winterrit_2026_kerstrit`, "Kerstrit 2026") en staan in een eigen categorie **Evenementen** op het Badges-scherm. Ze verschijnen vanaf de start van het evenement (alleen voor edities die overlappen met de meting) en zijn alleen tijdens het evenement te halen. Daarna blijven ze zichtbaar: gehaald in kleur, gemist gedimd met "Niet gehaald" (niet meer te volgen). Ze tellen gewoon mee voor XP, worden nooit afgepakt en zijn met terugwerkende kracht berekend zoals andere badges.

### Winterrit
- Van **6 december 00:00 tot en met 1 januari 23:59**, elk jaar terugkerend; vanaf 2 januari 00:00 weer uit. De editie heet naar het jaar waarin hij begint ("Winterrit 2026" loopt tot 1 januari 2027).

#### Weekuitdagingen tijdens de Winterrit
Binnen het evenement vervangen vaste thema-uitdagingen de gewone weekuitdagingen; elke thema-uitdaging is **150 XP** waard. De cockpitkaart toont dan "WINTERRIT · WEEKUITDAGING".

| Periode (2026) | ISO-week | Naam | Opdracht | Voorwaarde |
|---|---|---|---|---|
| 7–13 dec | 2026-W50 | Lichtjesroute | Rij 150 km na zonsondergang | km in ritblokken die starten tussen 16:30 en 23:59; gehaald zodra 150 km bereikt is |
| 14–20 dec | 2026-W51 | Pakjesronde | Rij op 5 verschillende dagen | dagen met ≥ 1 km; gehaald op de vijfde dag |
| 21–27 dec | 2026-W52 | Vol voor de feestdagen | Laad tot 100% vóór kerstavond | een laadsessie die eindigt op 100% tussen 21 dec 00:00 en 23 dec 23:59; daarna gemist. Alleen met laadsensoren én SoC-sensor, anders gewone uitdaging |
| 28 dec–1 jan | 2026-W53 | Oliebollenweek | Rij deze week minder dan 150 km | beoordeeld op 1 jan 23:59 |

- De weken lopen maandag–zondag; de laatste week is afgekapt op 1 januari (de resterende dagen van die ISO-week horen bij geen uitdaging). Zondag 6 december valt buiten de thema-weken en hoort bij de gewone week ervoor. Na het evenement gaan de gewone weekuitdagingen verder.
- **Alleen 2026 is vastgelegd.** Hoe de thema-weken in latere jaren vallen (niet elk jaar passen er vier hele maandag-weken in 6 dec–1 jan) moet nog worden bepaald; tot die tijd lopen in andere jaren de gewone weekuitdagingen door. Het evenement zelf (badges zonder uitdaging, adventskalender, versiering) is er wel elk jaar.

#### Badges
| Badge | Voorwaarde | XP |
|---|---|---|
| Pakjesavondrit | ≥ 1 km gereden op 6 december | 50 |
| Lichtjesjager | uitdaging Lichtjesroute gehaald | 100 |
| Kerstrit | ≥ 1 km gereden op 25 of 26 december | 75 |
| Witte kerst (verborgen) | een ritblok (≥ 2 metingen) op 24–26 december dat start bij < 0 °C; alleen met `temperature_entity` | 150 |
| Rendier-express | ≥ 1.000 km gereden tijdens het evenement (met voortgang) | 200 |
| Oudejaarsrit | een ritblok (≥ 2 metingen, zoals alle tijd-badges) op 31 december dat start vóór 18:00 | 50 |
| Kerstster | alle vier de Winterrit-uitdagingen gehaald (met voortgang) | 250 |

- Lichtjesjager en Kerstster bestaan alleen in jaren met vastgelegde thema-uitdagingen (nu alleen 2026).
- Geen badges of uitdagingen rond de jaarwisseling of 's nachts op oudejaarsavond.
- Elke badge heeft een eigen pixel-art icoon: cadeautje, lichtjesslinger, kerstboom, sneeuwkristal, rendier, klok en ster. Geen merken of bekende figuren.

#### Adventskalender (cockpit)
- Kaart **"Adventskalender"** direct onder de weekuitdaging, alleen zichtbaar van 6 tot en met 31 december: een horizontaal scrollbare rij van 26 pixel-deurtjes (6–31), waarbij vandaag in het midden in beeld staat. De pagina zelf scrolt nooit horizontaal.
- Alleen het deurtje van vandaag gaat open bij een tik, en alleen op die dag. Het toont een kort weetje op basis van de eigen data of de Wereldreis-afstanden (bijv. "Deze maand reed je al net zo ver als van Amsterdam naar Rome"), deterministisch per dag, en levert **10 XP** op. Bij de tik wiebelt het deurtje kort; het gaat open met het weetje zodra de server het heeft opgeslagen, en XP en teller verversen daarna op de achtergrond. Een geopend deurtje toont een cadeautje; een tik toont het weetje opnieuw. Een **gemist deurtje** (een eerdere dag in december die je niet opende) kun je later nog openen: je ziet het weetje van die dag, met "· ingehaald, geen XP", maar het levert **geen XP** op. Of een deurtje is ingehaald, volgt uit de dag waarop het is geopend (geen extra kolom nodig). Gemiste deurtjes blijven gedimd zolang ze dicht zijn; toekomstige deurtjes blijven dicht. Is het deurtje van vandaag al open en zijn er nog gemiste, dan staat onder de kalender "Gemiste deurtjes kun je nog openen, alleen zonder XP."
- Opgeslagen in de database (tabel `advent_doors`: dag, moment, weetje; migratie 8). De XP telt mee voor het level, maar deurtjes verschijnen niet als badge, in het reveal-scherm of in de tijdlijn.
- Bij Feestmodus uit blijft de kalender zichtbaar, maar zonder versiering (geen lint op de deurtjes, geen gloed).

#### Versiering (alleen met Feestmodus aan, tijdens het evenement of in het voorbeeld)
- **Lichte modus:** pixel-sneeuw achter de kop (16 vlokjes) en rond de kilometerteller (20 vlokjes): vierkantjes van 3–4 px en af en toe een klein pixel-kruisje, in zachte blauwgrijze tinten en wit met een dun randje, zodat ze op een witte achtergrond zichtbaar zijn zonder te overheersen. De valafstand volgt de hoogte van het vlak, zodat elk vlokje de hele tijd in beeld is; met een rustige zijwaartse beweging en zacht in- en uitfaden. In de kop vallen de vlokjes vóór het logo en de instellingenknop langs (klikken gaat er gewoon doorheen); bij de kilometerteller vallen ze achter het display. Onderin het kilometerteller-vak ligt een dun laagje pixelsneeuw met daarop, linksonder, een klein pixel-sneeuwpopje (hoge hoed, wortelneus, rode sjaal in de accentkleur, takjesarmen); het vak wordt daarvoor iets hoger. Het popje staat stil en verschijnt alleen samen met de sneeuw.
- **Donkere modus:** kleine pixel-lampjes die langzaam knipperen langs de boven- en onderrand van het LCD-scherm, in rood, wit en warm goud `#F2B33D`.
- Een pixel-kerstmutsje op het stuur-icoon van de Cockpit-tab.
- **Reveal-scherm:** de pixel-burst wordt kleine pixel-sneeuwvlokjes. Op 1 januari verschijnt bij de eerste keer openen pixel-vuurwerk over het hele scherm met "Gelukkig 2027!" (jaartal dynamisch).
- Alleen CSS-animaties (geen canvas-loops). Alle animaties staan uit bij `prefers-reduced-motion` en worden gepauzeerd zolang het tabblad niet zichtbaar is.

#### Jaaroverzicht
- Tijdens en na het evenement staat in het jaaroverzicht een kaart **"Winterrit 2026"**: de gehaalde evenement-badges (iconen), de km tijdens het evenement en het aantal geopende adventsdeurtjes ("X van de 26").
- Bij de eerste keer openen vanaf **25 december** (als het jaaroverzicht beschikbaar wordt) verschijnt in het reveal-scherm de melding **"Je jaaroverzicht is klaar"** met een knop "Naar je jaaroverzicht" (los van de Feestmodus).

### API
- `GET /api/event` (met `?preview=1` voor het voorbeeld): actief evenement, Feestmodus, of er versierd wordt en de adventskalender met de deurtjes.
- `POST /api/advent/open`: opent het deurtje van vandaag, of met `{ day }` een gemist deurtje van eerder deze maand (zonder XP). Antwoord: dag, weetje, `late` en `xp`. 400 buiten 6–31 december, voor een toekomstige of ongeldige dag; 409 als het al open is. In `GET /api/event` heeft elk deurtje ook `late` en `xp`.
- `GET /api/reveal` geeft ook `theme: 'winter' | null`; `?preview=winterrit` geeft voorbeelditems zonder seen-keys.

## 5. Laadbingo

Een bingospel op het startpercentage van je laadsessies. Pure logica in `game/src/bingo.ts`; alles wordt afgeleid uit de laadsessies en dus met terugwerkende kracht (opnieuw) berekend. Alleen beschikbaar met laadsensoren én een accupercentage-sensor (zonder SoC is het startpercentage onbekend).

### Kaart
- Een kaart van 10×10 met de getallen 1–99 per tiental: rij 1 = 1–10, rij 2 = 11–20, … rij 10 = 91–99. Op de 100e positie staat een gratis vakje **★** dat altijd afgestreept is.
- Een vakje wordt afgestreept als een **geldige** laadsessie start op exact dat afgeronde SoC-percentage (`Math.round`, dus 62,5 → 63). Geldig = zoals de sessielijst ze toont, dus na het filter op vals-positieven. Alleen **afgeronde** sessies tellen (een lopende sessie kan nog afvallen); 0% en 100% staan niet op de kaart.
- Per vakje wordt de datum van de eerste stempel op die kaart bijgehouden (de start van de sessie).
- **Teller:** per percentage (1–99) wordt all-time bijgehouden hoe vaak een geldige sessie daarop startte, over alle kaarten heen.

### Bingo's en kaartwissel
- Lijnen: 10 rijen, 10 kolommen en 2 diagonalen (↘ 1–12–…–89–★ en ↙ 10–19–…–91). Een lijn met ★ heeft maar 9 getallen nodig.
- Elke volle lijn levert per kaart eenmalig **150 XP** op; een volle kaart **1.000 XP**. Deze XP tellen mee voor het level (intern, niet als badge in het raster en niet in de tijdlijn).
- Na een volle kaart begint automatisch **Kaart 2**: een lege kaart met alleen sessies die na de sessie die de kaart vol maakte zijn gestart. De all-time tellers lopen door. Oude kaarten blijven terug te kijken.
- **Kruisbingo:** één sessie maakt in één keer twee of meer lijnen vol.
- **Dichtstbij:** de nog niet volle lijn met de minste open vakjes; bij een gelijkstand gaat een rij vóór een kolom vóór een diagonaal (daarna de eerste op de kaart). Namen: "rij 71–80" (rij 10: "rij 91–99"), "kolom …3" (de kolom met getallen op 3; kolom 10: "kolom …0"), "diagonaal ↘" / "diagonaal ↙".

### Badges (categorie Laden, met terugwerkende kracht)
| Badge | Voorwaarde | XP | Voortgang |
|---|---|---|---|
| Eerste bingo | eerste volle lijn (rij, kolom of diagonaal) | 100 | vakjes in de best gevulde lijn / 10 |
| Volle kaart | eerste volledig afgestempelde kaart | 500 | afgestreept / 99 |
| Vaste prik | ≥ 10 sessies gestart op hetzelfde percentage | 75 | hoogste teller / 10 |
| Stamgast | ≥ 25 sessies gestart op hetzelfde percentage | 200 | hoogste teller / 25 |
| Halve kaart | ≥ 50 vakjes afgestempeld op één kaart (★ telt niet) | 150 | afgestreept / 50 |
| Schuin gaan | eerste diagonaal-bingo | 150 | – |
| Dubbelgangers | 11, 22, 33, 44, 55, 66, 77, 88 en 99 allemaal minstens één keer gestart (all-time) | 200 | gehaald / 9 |
| Kruisbingo (verborgen) | één sessie maakt in één keer twee of meer lijnen vol | 250 | – |

Badges met voortgang zijn te volgen. Elke badge heeft een eigen pixel-icoon (mini-kaart met lijn, volle kaart, halve kaart, diagonaal, kruis, punaise, koffiemok, tweeling).

### Tegel op de Laden-pagina
- Direct onder de Accu-kaart en vóór de periodekeuze.
- Links een mini-weergave van de huidige kaart als 10×10-pixelraster: afgestreept in accentrood, open in de gedimde lijnkleur, ★ in goud `#F2B33D` en het vakje met de hoogste all-time teller in een fellere tint accentrood.
- Rechts het label "Laadbingo" (vanaf kaart 2: "Laadbingo · kaart 2"), de waarde "X / 99" in het LCD-font en de subtekst "Dichtstbij: rij 71–80, nog 2". Alles op één regel.
- De hele tegel is klikbaar en opent de volledige kaart.

### Volledige kaart
- Eigen scherm op `#/laden/bingo` (eerdere kaarten: `#/laden/bingo/2`), met een terugknop "‹ Laden"; de browser-terugknop werkt. In de navigatie blijft Laden actief.
- Het 10×10-raster vult de breedte; de getallen blijven leesbaar op 375px (pixel-font met `clamp()`).
- Afgestreepte vakjes krijgen een pixel-stempel (blokkige schijf) in accentrood met het getal in wit; ★ in goud. De meest recente stempel licht kort op (uit bij `prefers-reduced-motion`).
- Rechtsonder in elk vakje een klein, gedimd "×N" vanaf N ≥ 2 (all-time teller), zonder het hoofdgetal te verstoren. Het staat in de hoek naast de stempel en heeft daarom altijd de gedempte tekstkleur (ook op afgestempelde vakjes), zodat het in de lichte én de donkere modus leesbaar is.
- Een tik op een vakje toont "63% · 4× gestart · eerste keer ma 9 nov" (of "nog niet op deze kaart").
- Behaalde lijnen worden met een rode lijn over het raster gemarkeerd.
- Onderaan: het aantal bingo's op deze kaart, het meest gestarte percentage (met aantal), en "Kaart 1" met een kiezer voor eerdere kaarten (zodra er meer dan één kaart is).

### Reveal-scherm
- Een nieuw vakje: "Laadbingo: 63% afgestempeld!" met een stempelanimatie (het getal wordt op een vakje gestempeld). Zijn er meer dan 3 nieuwe vakjes tegelijk (bijv. de eerste keer na de update), dan één item "Laadbingo: 30 vakjes afgestempeld!" met een knop naar de kaart.
- Een bingo: "BINGO! Rij 61–70" (of "Kolom …3" / "Diagonaal ↘") met een pixel-burst en +150 XP; een volle kaart: "Kaart 1 vol!" (+1.000 XP).

### Jaaroverzicht en deelkaart
- Kaart "Laadbingo" in het jaaroverzicht: het aantal vakjes dat dat jaar is afgestempeld, het aantal bingo's dat jaar, het meest geladen startpercentage van dat jaar en de mini-kaart (de kaart zoals hij aan het eind van het jaar, of nu, was).
- De mini-kaart staat ook op de deelkaart: een rij met het raster, "X / 99" en het aantal bingo's. De badge-iconen eronder worden zo nodig kleiner, zodat ze nooit de voettekst raken.

### API
- `GET /api/bingo`: beschikbaarheid, alle kaarten (stempels met datum, voltooide lijnen), de all-time tellers, het meest gestarte percentage, de lijn die het dichtst bij een bingo is en de lijndefinities.

## 6. Schermen

Navigatie met de tabs Cockpit, Badges, Historie en Laden (Laden alleen met laadsensoren). Instellingen zitten achter een tandwiel. De navigatie-iconen zijn pixel-art (Cockpit: een stuur; Instellingen: een tandwiel met 8 tanden en een rond gat). De positie is instelbaar (Instellingen → Navigatie):
- **Boven** (standaard): een sticky balk direct onder de kop "Q4 QUEST", met een achtergrond in de themakleur zodat content er niet doorheen schijnt, pixel-iconen met label en een rode onderstreping voor de actieve tab.
- **Onder**: een vaste balk onderaan het scherm.
- **Automatisch**: onder als de user agent "Home Assistant/" bevat (de Companion-app), anders boven.
- Onderaan is er altijd ca. 24px + `env(safe-area-inset-bottom)` marge; bij navigatie onder komt daar de hoogte van de balk bij.

1. **Cockpit** (in deze volgorde: kilometerteller, level, weekuitdaging, van 6 t/m 31 december de adventskalender (zie Evenementen), vandaag/week/maand, de tegels "Op rij gereden" en "Accu · bereik", en als laatste de Badges-kaart)
   - Grote kilometerteller in LCD-cijfers die bij het openen kort "doortelt" naar de huidige stand. Er staat geen regel "Bijgewerkt … geleden" onder; de kaart is zo compact mogelijk.
   - Bijgewerkt-indicator rechtsonder binnen het LCD-scherm: een klein label in het pixel-font (ca. 55% van de hoogte van de "km"-eenheid) in het accentrood met ca. 50% opaciteit: "↻" + korte notatie van de laatste update van de kilometerstand (`NU` bij minder dan 2 minuten, anders `12M`, `3U` of `2D`). Is de update ouder dan 6 uur, dan wordt de opaciteit ca. 85%. Bij een tik of hover verschijnt de volledige tekst ("Bijgewerkt 3 uur geleden") als tooltip. Werkt in de lichte en de donkere LCD-variant.
   - Levelkaart: level, rangtitel en XP-balk. Onder de balk één regel in de gedempte tekstkleur, met dezelfde opbouw en tekstgrootte als de onderste regel van de weekuitdaging-kaart: links "X XP" (totaal), rechts "nog Y XP tot level N+1". Geen aparte kolom met XP-tekst naast het level. Een tik op de rang opent het **rangenoverzicht**: bovenaan een kleine samenvatting (totaal XP in het pixel-font, daaronder "X uit kilometers · Y bonus"), dan alle rangen met levelbereik, XP-drempel en een eigen pixel-art icoon; de huidige rang gemarkeerd, toekomstige rangen gedimd.
   - De weekuitdaging van deze week. Regel 1: klein label "WEEKUITDAGING" (gedempt, hoofdletters) links en "+100 XP" als kleine badge rechts. Regel 2: de titel (vet) en regel 3: de opdracht, beide over de volle breedte met het icoon links ervan. Dan de voortgangsbalk. Laatste regel: voortgang ("2 / 4 dagen") links en resterend ("nog 6 dagen") rechts. Korte labels breken nooit af.
   - Vandaag, deze week en deze maand in km.
   - **Streak** en **Accu** naast elkaar, in dezelfde opbouw als de kaarten Vandaag/Week/Maand: label bovenaan, waarde eronder, geen subtekst. Streak: label "Op rij gereden", waarde "9 dagen". Accu: label "Accu · bereik", waarde "87% · 335 km" (met maar één sensor alleen "Accu" of "Bereik" met die waarde); verschijnt alleen met een SoC- of actieradius-sensor.
   - Als laatste blok de kaart **Badges** met twee helften. Links de laatst ontgrendelde badge (icoon, naam, datum). Rechts de gevolgde badge (zie Badges → Gevolgde badge) met een cirkelvormige voortgangsring in pixel-stijl (blokjes in rood op de lijnkleur) om het icoon, met de naam en "nog X" eronder. Een tik op een helft opent die badge op het Badges-scherm (`#/badges/<id>`: scrollt ernaartoe en opent de detailweergave). Er is geen losse kaart voor de gevolgde badge, en geen aparte maanreis- of bestemmingskaart.
2. **Badges**
   - Raster per categorie (Rijden, Laden, Zuinigheid, Groen, Uitdagingen, Wereldreis, Legendarisch, Evenementen). Evenementen verschijnt pas vanaf de start van het eerste evenement; gemiste evenement-badges zijn gedimd met "Niet gehaald". Ontgrendeld: icoon in kleur met datum en bonus-XP. Vergrendeld: silhouet met hint. Verborgen badges tonen "???" (naam en hint blijven geheim tot ontgrendeling). Badges die van een niet-ingestelde sensor afhangen, verschijnen niet.
   - Voortgang: vergrendelde telbare badges (Wereldreis, Maanreis, laadaantallen, streaks, maand-/week-km, megawattuur) tonen een dun voortgangsbalkje met "huidig / doel". Streaks tellen de huidige reeks, maand/week de lopende periode.
   - Kaarten: twee kolommen op schermen smaller dan 420px, anders drie (vier vanaf 560px). Namen worden nooit midden in een woord afgebroken.
   - Teller "x / y".
3. **Historie** (van boven naar beneden)
   - **Periodekeuze** (gedeeld onderdeel, zie Periodekeuze hieronder; eigen bewaarde keuze `setting.history_period`, standaard All-time).
   - **Vier tegels** in een raster van 2×2, met dezelfde opbouw als de Laden-tegels (zie Statistiektegels):
     - Gereden: km in de periode / de werkelijke periode in korte datums ("2 nov – 11 nov"; jaartal alleen bij een jaargrens), vanaf de start van de meting en tot en met vandaag (bij All-time dus vanaf de start van de meting). Bij **All-time**: de huidige kilometerstand van de odometer (het echte totaal, ook de km vóór de start van de meting) met de subtekst "totaal".
     - Rijdagen: aantal dagen met ≥ 1 km / "van Y" (Y = dagen in de periode vanaf de start van de meting tot en met vandaag).
     - Gem. per dag: gereden km ÷ alle dagen in de periode vanaf de start van de meting tot en met vandaag (dagen zonder ritten tellen mee als 0 km), met één decimaal / "hoogste X km" (de hoogste dagafstand in de periode).
     - Drukste dag: de weekdag met het meeste totaal aantal km in de periode, voluit met een hoofdletter ("Maandag") / "X km totaal". Past de naam niet op één regel, dan wordt het font van de waarde kleiner (gemeten), nooit afgebroken.
     - Zonder data in de periode: "–" met "geen data".
   - **km-grafiek** ("Gereden · <periode>"): volgt de periodekeuze; Week en Maand per dag, Jaar en All-time per maand; vaste vensters (alle dagen/maanden van de periode, ook zonder data), dagen/maanden vóór de meting gedimd. Geen eigen Dag/Week/Maand-knoppen of pijltjes in de kaart. Boven de grafiek de waarde van de aangetikte staaf, of anders van vandaag (met de daggemiddelde temperatuur bij dagen). Onder de grafiek een samenvattingsregel: de km van de periode vet links ("705 km") en gedempt het gemeten bereik met korte datums ("12 okt – 11 nov"; jaartal alleen als de periode over een jaargrens gaat), nooit afgebroken (`white-space: nowrap`). Bij **All-time** staat links een gedimde staaf "eerder" met de km vóór de start van de meting (= de eerste bekende odometerstand), alleen als die > 0 is; de samenvattingsregel toont dan het totaal van alle staven (gelijk aan de kilometerstand) met "totaal t/m <datum>". Rijdagen, Gem. per dag en Drukste dag blijven op de gemeten dagen gebaseerd; bij Week, Maand en Jaar is er geen "eerder"-staaf.
   - Verbruik per maand met gemiddelde temperatuur (zie Temperatuur); de uitlezing "november 2026 · gem. 4,8 °C" (met spaties rond de punt). Waarde en label breken niet af; op een smal scherm schuift het label als geheel onder de waarde.
   - **Records · all-time**: de recordlijst over alle tijd.
   - **Ritblokken · <periode>**: ritblokken die in de gekozen periode begonnen (nieuwste eerst, max. 100), met de temperatuur bij de start.
   - Jaaroverzichten en de geschiedenis van de weekuitdagingen (regel 2: titel van de uitdaging · voortgang / doel).
   - Tijdlijn van gebeurtenissen (badges, Wereldreis-bestemmingen, level-ups).
4. **Laden**
   - Volgorde van boven naar beneden: Accu, de Laadbingo-tegel (zie Laadbingo), periodekeuze, tegels (Sessies, Geladen, Verbruik, Gem. laadvermogen), de grafiek Geladen, Groen en Sessies. Er is geen scheidingskop; de titels van Geladen, Groen en Sessies tonen de gekozen periode erachter ("Geladen · november 2026"), zodat duidelijk is welke onderdelen de periode volgen.
   - **Accu** bovenaan (lijngrafiek van de SoC met laadsessies als gearceerde vlakken), los van de periodekeuze, met een eigen kleine segmentknop 24 uur · 7 dagen · 30 dagen (standaard 7 dagen). Laadvlakken in het accentrood `#E30613`: AC met ca. 18% en DC met ca. 35% dekking, in de lichte en de donkere modus; de legenda gebruikt exact dezelfde kleur en dekking. Alleen met een SoC-sensor.
   - **Periodekeuze** (gedeeld onderdeel, zie hieronder; eigen bewaarde keuze `setting.charging_period`, standaard All-time). De keuze geldt voor de tegels, de grafiek Geladen, Groen en de sessielijst.
   - **Vier tegels** in een raster van 2×2 (zie Statistiektegels): Sessies "9" / "8 AC · 1 DC". Geladen ⓘ "208 kWh" / "AC X · DC Y". Verbruik ⓘ "25,2 kWh" / "per 100 km" (zie Verbruiksschatting; minder dan 100 km: "–" / "te weinig data"). Gem. laadvermogen "11,2 kW" / "AC X · DC Y": het gemiddelde over de afgeronde sessies in de periode van kWh ÷ duur per sessie, met de gemiddelden per type (ontbreekt een type, dan valt dat deel weg; zonder sessies "–" / "geen sessies"). De ⓘ bij Geladen legt uit dat de kWh een schatting is; de ⓘ bij Verbruik bevat de uitleg van de methode.
   - **Geladen** (staafgrafiek): Week en Maand per dag, Jaar en All-time per maand; AC en DC gestapeld in twee tinten rood, met legenda. Vaste vensters: alle dagen/maanden van de periode staan erin, ook zonder data; dagen/maanden vóór de start van de meting zijn gedimd. Boven de grafiek het totaal van de periode ("totaal · AC X · DC Y"), of van de aangetikte staaf.
   - **Groen** over de gekozen periode: CO₂ bespaard, liters niet verbrand en "Gelijk aan X bomen" (zie Groen), berekend met dezelfde verbruikte energie als Verbruik (geladen kWh + verschil in accupercentage × accucapaciteit) en de km in de periode. Bij All-time zijn het precies de totalen sinds de start. Een rij pixel-boompjes volgt dezelfde waarde (één per boom, de laatste gedeeltelijk gevuld, max. 20 zichtbaar, daarna "+ X"). Uitleg achter een ⓘ. Daaronder een dunne voortgangsbalk die altijd het **totaal** toont: "Totaal X kg · nog Y kg tot <badgenaam>" (volgende CO₂-badge); zijn alle CO₂-badges gehaald, dan "Alle Groen-badges gehaald" (volle balk). De drie waarden staan als tegels in dezelfde opbouw als de andere tegels (label / waarde in het LCD-font met kleine eenheid / één gedempte regel), op gelijke hoogte en zonder afbreken: CO₂ "75 kg" / "bespaard", Benzine "51 liter" / "niet verbrand", Bomen "3,8" / "jaar CO₂-opname". Daaronder de pixel-boompjes en de badge-voortgang.
   - **Sessies**: alleen sessies die in de gekozen periode begonnen (datum, AC/DC, kWh-schatting, SoC van → naar), gegroepeerd per maand met een kop ("November 2026"); datums in de rijen zonder jaartal, kort ("ma 9 nov").
   - Rechts in de kop van de Sessies-kaart drie kleine segmentknoppen **Alle · AC · DC** (standaard Alle, niet bewaard). Ze filteren alleen de sessielijst binnen de gekozen periode; maandkoppen zonder sessies verdwijnen. Zijn er geen sessies van het gekozen type: "Geen AC-sessies in deze periode" (resp. DC).
   - **Keuze "Laadsessies · Op één lading"** in de Sessies-kaart (onder de kop, volle breedte; niet bewaard; alleen met SoC-sensor). Bij "Op één lading" heet de kaart "Op één lading · <periode>", verdwijnt het AC/DC-filter en geldt de periodekeuze (ladingen die in de periode begonnen, nieuwste eerst, de lopende bovenaan).
     - Direct onder de keuze een subtiele, gedempte regel met een kroontje: "Record: 377 km · zo 18 – ma 19 okt", het all-time record van de werkelijk gereden km op één lading (afgeronde ladingen, los van de periodekeuze). In de lijst krijgt de recordlading een klein grijs kroontje naast de km; gaat de lopende lading eroverheen, dan staat daar een rood kroontje.
     - Bovenaan (met temperatuursensor) de grafiek **Bereik vs. temperatuur**: per afgeronde lading met ≥ 10% gebruikt een pixel-stip (x = gemiddelde temperatuur, y = geschat bereik), een gestippelde trendlijn (lineair, vanaf 5 ladingen over ≥ 5 °C) en eronder "Trend: bij −6 °C ~ 436 km · bij 24 °C ~ 432 km" (dit bijschrift mag over meerdere regels lopen en wordt nooit afgekapt). Een tik op een stip toont temperatuur, bereik en km.
     - Rijen in dezelfde opbouw als de laadsessies: links de gemiddelde temperatuur ("−2°", of "–"), midden de periode ("ma 9 – do 12 nov"; lopend: "sinds ma 23 nov" met "● nu") en "3 dagen · 12 ritten" (onder een dag: "14 uur"), rechts de **werkelijk gereden km** (vet) en het SoC-bereik "80% → 22%". Onder de rij een 4px-balk als spiegelbeeld van de laadbalk: wat over is in gedempte kleur, wat gebruikt is in vervaagd rood.
     - Uitklapdetail (één tegelijk): begin, einde, geschat bereik op een volle accu, km per 10% accu, verbruik, gemiddelde temperatuur en laagste accu.
   - Elke rij is een grid met drie vaste kolommen en twee regels. Links het AC/DC-label (vaste breedte, verticaal gecentreerd). Midden: regel 1 de datum, regel 2 "HH:MM · duur" (gedempt). Rechts (rechts uitgelijnd): regel 1 "~X kWh" (vet), regel 2 het SoC-bereik "71% → 100%" (gedempt). Alles `white-space: nowrap`; niets springt naar een extra regel.
   - Onder elke rij een dunne (4px) balk over de volle breedte: gedempte kleur tot het startpercentage, rood van start tot eind, de rest leeg. Geen los accu-icoon in de rij.
   - **Lopende sessie:** dezelfde uitlijning als de andere rijen, zonder extra streep. In plaats van de duur (en bij Einde in het detail) staat "● nu": een klein rood bolletje (accentkleur) met een rustige pulsanimatie, gevolgd door "nu". Het rode deel van de SoC-balk krijgt een subtiele, langzaam bewegende glans. Bij `prefers-reduced-motion` staan beide animaties uit (bolletje en balk blijven statisch).
   - Gemiddeld vermogen staat alleen in een uitklapdetail: een tik op de rij toont begin- en eindtijd, gemiddeld kW en het type ("AC" of "DC", zonder uitleg over hoe het is bepaald). Er is maar één rij tegelijk open.
   - Alle grafieken werken in de lichte en de donkere modus.
- **Periodekeuze** (één herbruikbaar onderdeel, gebruikt op Laden en Historie): segmentknop Week · Maand · Jaar · All-time (zelfde stijl als de andere segmentknoppen). Bij Week/Maand/Jaar staan eronder pijltjes ‹ › om door periodes te bladeren, met de periode als tekst ("week 46, 2026", "november 2026", "2026"). Bladeren gaat niet verder terug dan de periode van de eerste meting en niet verder vooruit dan de huidige. Elke pagina onthoudt haar eigen keuze; standaard All-time. De API neemt `?period=week|month|year|all&key=…`; zonder `period` geldt de bewaarde keuze. De vierde knop heet "All-time" (intern `all`, zodat een eerder bewaarde keuze blijft werken); kopjes tonen de periode erachter, bijv. "Gereden · All-time", "Sessies · All-time".
- **Statistiektegels** (Laden en Historie): vier tegels in een raster van 2×2, met exact dezelfde opbouw en hoogte. Regel 1: label (gedempt), met een ⓘ rechts waar van toepassing. Regel 2: waarde in het LCD-/pixel-font met een kleine eenheid, op één regel. Regel 3: één gedempte regel. Geen losse teksten zoals "schatting". Lettergroottes schalen mee met de breedte van het raster, zodat alles ook op een smal scherm (375px) op één regel past. Past een waarde of de gedempte regel toch niet, dan wordt het font van die regel kleiner gemaakt (gemeten) in plaats van af te breken.
- **ⓘ-uitleg** (overal in de app): de uitgeklapte uitleg staat in een eigen kader met een licht getinte achtergrond (lichte modus iets donkerder dan de kaart, donkere modus iets lichter), afgeronde hoeken, ca. 12px padding en ca. 12px ruimte erboven en eronder; tekst ca. 90% van de bodytekst in de gedempte kleur. De inhoud bestaat uit korte regels of een lijstje, niet uit één alinea. Groen: CO₂ (km × uitstoot benzineauto − verbruikte kWh × uitstoot stroom), Benzine (km × liters per 100 km), Bomen (één boom neemt ±20 kg CO₂ per jaar op), "Factoren pas je aan in de app-configuratie in HA". Geladen en Verbruik op dezelfde manier.
- **x-as van staafgrafieken** (Historie en Laden): elk label staat gecentreerd onder zijn eigen staaf, ook bij één of twee staven. Alleen als de labels niet naast elkaar passen (gemeten tekstbreedte), krijgt elke k-de staaf een label, geteld vanaf de nieuwste; het eerste en het laatste label worden dan zo nodig net binnen de grafiek geschoven, zodat niets wordt afgekapt.
5. **Instellingen** (klein, via een tandwiel)
   - Status van de HA-verbinding.
   - Welke sensoren zijn ingesteld.
   - Backfill opnieuw starten.
   - Export van de eigen data als JSON (download, nooit naar de repo).
   - Weergave: Automatisch / Licht / Donker (standaard Automatisch, via `prefers-color-scheme`). De keuze wordt in de database opgeslagen.
   - Navigatie: Boven / Onder / Automatisch (standaard Boven). De keuze wordt in de database opgeslagen.
   - Evenementen: Feestmodus aan/uit en de knop "Voorbeeld Winterrit" (zie Evenementen).
   - Knop "Voorbeeld jaaroverzicht": toont het jaaroverzicht van het lopende jaar met de data tot nu toe, ook vóór 25 december.
6. **Jaaroverzicht** (volledig scherm, geen tab)
   - Swipebare kaarten (vegen, pijlen, toetsenbord of stippen): intro, totaal km (en aantal rijdagen), beste dag, beste week, langste streak, aantal laadsessies en geladen kWh, AC/DC-verhouding, Groen (CO₂, liters, bomen), nieuwe badges (met iconen en bonus-XP), level-groei (level aan het begin → nu/eind, met XP en rang), "Rondje aarde"-vergelijking (km ÷ 40.075) en een afsluiter. Kaarten zonder gegevens (bijv. laden zonder laadsensoren) vallen weg.
   - **Deelkaart** als laatste slide: een PNG van 1080×1920, getekend met canvas (geen screenshot-library) in de huisstijl van het actieve thema, pas nadat de fonts geladen zijn. Inhoud: "Q4 Quest" + jaar, grote LCD-weergave van de gereden km dat jaar, een raster met hoogtepunten (beste dag, beste week, langste streak, laadsessies, geladen kWh, AC/DC-verhouding, level en rang aan het eind van het jaar), een rij met CO₂ bespaard, liters niet verbrand en bomen, en de in dat jaar gehaalde badges als pixel-iconen. Niets herleidbaars: geen totale kilometerstand van de auto, geen ritdatums of -tijden. De slide toont een voorbeeld; de knop **Delen** gebruikt `navigator.share` met het bestand als `canShare({ files })` dat ondersteunt, en downloadt anders `q4-quest-<jaar>.png`.
   - Alles per kalenderjaar in de tijdzone van HA. Begon de meting in dat jaar, dan loopt het overzicht vanaf de eerste meting; badges die al bij de eerste meting gehaald waren, tellen niet als nieuw.
   - Beschikbaar vanaf **25 december** (eerste kerstdag) van dat jaar; eerdere jaren blijven altijd terug te kijken (lijst "Jaaroverzichten" in Historie). Van 25 december tot en met 7 januari staat een melding op de Cockpit (tot en met 31 december voor het lopende jaar, daarna voor het vorige jaar).
   - Zolang het jaar loopt ("tot en met vandaag") wordt het overzicht bij elke opening opnieuw berekend uit de data tot dat moment; vanaf 1 januari is het definitief (tot en met 31 december).

---

## 7. Vormgeving: "Night Drive Retro"

- **Thema's:** alle kleuren lopen via CSS-variabelen. De gebruiker kiest Automatisch, Licht of Donker (zie Instellingen).
  - **Donker:** achtergrond `#0A0A0C`, panelen `#141519`, lijnen `#24262C`, tekst `#E8E8EA`, gedempte tekst `#8A8D96`.
  - **Licht:** achtergrond `#F4F4F2`, panelen `#FFFFFF`, lijnen `#E2E2E0`, tekst `#141519`, gedempte tekst `#6A6D76`.
  - De kilometerteller is een LCD-instrument met rode cijfers: in de donkere modus donker, in de lichte modus een licht LCD (achtergrond `#E9E9E6` met een subtiele inset-schaduw, cijfers `#E30613`, lege voorloopnullen in rood met ca. 12% opaciteit, sterk verminderde scanlines en gloed, "km" in gedempt grijs). Grafieken passen mee.
- **Accent:** signaalrood `#E30613` voor voortgang, focus en nieuwe items. Daarnaast een zachte gloed (`box-shadow` in rood met lage opaciteit).
- **Retro:** LCD-/pixelfont voor cijfers en koppen (bijv. VT323 of "Press Start 2P", spaarzaam gebruikt), een strakke moderne sans-serif voor de rest (bijv. Inter of Space Grotesk). Subtiele scanlines alleen op de kilometerteller en het reveal-scherm.
- **Badge-iconen:** eigen pixel-art in SVG (16×16 of 24×24 raster), opgeschaald met `image-rendering: pixelated`.
- **App-iconen** (lichte stijl): `icon.png` (128×128) en `logo.png` (250×100) van de add-on, plus de favicon (32×32) en `apple-touch-icon` (180×180) van de webapp. Lichte achtergrond `#F0F0ED` met subtiele horizontale scanlines, een rode (`#E30613`) pixel-art gamecontroller (kruis links, vier knoppen in ruitvorm rechts) met een zachte rode gloed, en daaronder (icoon) of ernaast (logo) "Q4" of "Q4 QUEST" in het pixelfont. De favicon toont alleen de controller. Gemaakt met `tools/make-icons.mjs`.
- **Algemeen:**
  - Een SoC-bereik wordt overal geschreven met beide procenttekens: "71% → 100%" (nooit afgebroken, `white-space: nowrap`).
  - Geen merklogo's.
  - Respecteer `prefers-reduced-motion`.
  - Goed leesbaar op een telefoon, zonder horizontaal scrollen. De pagina wordt nooit breder dan het scherm, ook niet met een grotere tekstgrootte op het toestel: de kolom met kaarten is `minmax(0, 1fr)` en kaarten krimpen mee (`min-width: 0`). Tekst die niet past, kapt af met "…" of loopt door naar een volgende regel, maar duwt de kaart nooit breder. Getest met 16, 19 en 21px basistekst.
  - Lijsten (ritblokken, laadsessies, records, weekuitdagingen) gebruiken één vaste rij van twee regels: regel 1 de hoofdtekst links (bijv. datum) en de waarde rechts (vet, nooit afgebroken); regel 2 klein en gedempt (bijv. tijdvak of "rond HH:MM", en indien beschikbaar " · temperatuur"). De tijdlijn toont titel en daaronder de datum.
  - Fonts lokaal meeleveren, niet via een CDN (de add-on moet offline werken).

---

## 8. Fasen

Werk ze op volgorde af. Elke fase eindigt met een werkende, installeerbare versie.

0. **Skelet:** repo-structuur, `repository.yaml`, add-on-manifest met opties, Dockerfile en een "Hallo"-pagina via Ingress die toont of de HA-verbinding werkt. Mock-modus bestaat al. → `0.1.0`
1. **Collector + Cockpit:** WebSocket-subscriptie, opslag, backfill, XP/levels/mijlpalen en het Cockpit-scherm. → `0.2.0`
2. **Historie:** dagtotalen, ritblokken, records, het Historie-scherm en de grafieken. → `0.3.0`
3. **Laden:** laadsessies, kWh-schatting, verbruik en het Laden-scherm. → `0.4.0`
4. **Badges:** badge-engine met terugwerkende kracht, het Badges-scherm, het reveal-scherm en de seen-vlaggen. → `0.5.0`
5. **Jaaroverzicht:** een swipebare reeks kaarten met de hoogtepunten van het jaar (zie Schermen → Jaaroverzicht), beschikbaar vanaf 25 december (oorspronkelijk 1 december; verschoven in 1.9.3) en daarna per jaar terug te kijken, met een voorbeeldknop in Instellingen. → `1.0.0`

## 9. Niet in scope
Locatie/GPS, meerdere gebruikers of bestuurders, pushmeldingen, iets terugschrijven naar HA, en externe diensten of analytics.
