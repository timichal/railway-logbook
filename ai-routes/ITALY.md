# Italy

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Italy are in `data/egtre/pages/`, one for each region ("Italy (Veneto).wiki").

|     | Part                                                           | Area                | Routes     | State              |
| --- | -------------------------------------------------------------- | ------------------- | ---------- | ------------------ |
| 1   | North-east: Friuli-Venezia Giulia, Veneto, Trentino-Alto Adige | `IT-northeast`      | 85         | Done, all approved |
| 2   | Lombardia                                                      | `IT-lombardia`      | 148        | Done, all approved |
| 3   | North-west: Piemonte, Valle d'Aosta, Liguria                   | `IT-northwest`      | 105 to 120 |                    |
| 4   | Emilia-Romagna and Marche                                      | `IT-emilia-marche`  | 80 to 90   |                    |
| 5   | Toscana and Umbria                                             | `IT-toscana-umbria` | 85 to 95   |                    |
| 6   | Lazio, Abruzzo, Molise                                         | `IT-lazio-abruzzo`  | 60 to 80   |                    |
| 7   | Campania, Basilicata, Puglia                                   | `IT-south`          | 95 to 120  |                    |
| 8   | Calabria, Sicilia, Sardegna                                    | `IT-islands`        | 75 to 95   |                    |

Eleven more were made with the neighbours, from Austria, Slovenia and Switzerland to the first station in Italy.

## The timetable

`data/gtfs/it` is made by `tools/italianFeed.mjs` out of five feeds, looked up on 30 and 31 December 2026:

| Feed               | What it has                                         | Until            | Where from                                                                                             |
| ------------------ | --------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------ |
| Trenitalia         | its own trains, no excursions                       | 12 June 2027     | https://raw.githubusercontent.com/deryclem/trenitalia-gtfs/refs/heads/main/gtfs-trenitalia.zip (CC BY) |
| Trenord            | all its trains, with TILO's to Italy                | 11 December 2027 | https://www.dati.lombardia.it/download/3z4k-mxz9/application%2Fzip (CC BY 4.0, Regione Lombardia)      |
| STA (Südtirol)     | every train there                                   | 11 December 2027 | https://files.mobilitydatabase.org/mdb-3573/latest.zip                                                 |
| Trentino Trasporti | Trento - Mezzana                                    | 25 June 2027     | https://www.trentinotrasporti.it/opendata/google_transit_extraurbano_tte.zip                           |
| Austria            | the trains of ÖBB, DB and FUC that go on into Italy | 11 December 2027 | `data/gtfs/at`                                                                                         |

- **Not in it:** Italo, Trenitalia Tper (the regional trains of Emilia-Romagna, also Mantova - Modena, Suzzara - Parma, Suzzara - Ferrara and Cremona - Fidenza) and Venezia Mestre - Adria.
- `searchItaly.mjs` looks up single lines on lefrecce.it, one at a time. It gave the trains to Adria and Tper's in Lombardia's part.
- Trenord's trains to Milano Centrale and Como after 28 February 2027 aren't in it yet, as their timetable isn't published.
- **The summer of 2027** isn't published. Lines with trains in summer alone rest on 2026.

## Closures of 2027

| Line                                  | Without trains                                                                                  |
| ------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Bassano del Grappa - Primolano        | 13 December 2026 to 30 June 2027                                                                |
| Ponte nelle Alpi-Polpet - Calalzo     | 4 April to 12 June, and 12 September to 11 December 2027                                        |
| Treviso Centrale - Montebelluna       | 12 April to 16 May 2027                                                                         |
| Feltre - Belluno                      | 3 May to 5 September 2027                                                                       |
| Carnia - Tarvisio Boscoverde          | 26 May to 9 July 2027. RFI has proposed to start on 2 June. The night trains run by the Brenner |
| Conegliano - Ponte nelle Alpi-Polpet  | 12 September to 11 December 2027                                                                |
| Udine - Cividale del Friuli           | since 20 May 2024, without a date for the return                                                |
| Monza - Molteno                       | part of it, until 2 September 2027                                                              |
| Como Camerlata - Merone - Molteno     | 13 December 2026 to summer 2029                                                                 |
| Ponte San Pietro - Bergamo            | 5 February 2024 to December 2027                                                                |
| Bozzolo - Mantova                     | 14 January 2024 to the second half of 2028                                                      |
| Luino - Ternate-Varano Borghi         | 7 to 28 January 2027                                                                            |
| Bergamo - Seriate, Bergamo - Verdello | 2 to 6 January 2027                                                                             |

At Venezia Mestre some tracks are closed until 31 July 2027, but the trains run.

## The north-east

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (map 82) and the web were gone through. Of the 85 routes 82 are regular, 1 of them inactive, 1 is heritage and 2 are special, 1 of them inactive.

### Where lines are split

- **Verona Porta Nuova:** **[north junction]** for Trento, **[west junction]** for Brescia and **[south junction]** for Mantova and Bologna. The curves from the west to the north and to the south have routes. The ways through the goods station, for platforms 8 to 12, have a note, as they run beside the others.
- **Vicenza [junction]:** 1.5 km east of the station, where the lines to Schio and Cittadella part. The line to Padova has tracks of its own, 14 m across.
- **Bolzano - Bozen [junction]:** 1.6 km south of the station, where the line to Merano - Meran leaves.
- **Mezzocorona and Trento:** the narrow-gauge line to Mezzana has routes of its own beside the main line, for 8 km, as it has its own stations.
- **Venezia Mestre:** **[west junction]**, 1.8 km from the station, for the lines from Padova, Spinea and Adria, each on tracks of its own, and for the curve of the night train. **[north junction]** for Treviso and Portogruaro.
- **Marocco [junction]** and Spinea: the line that a Railjet and a night train take round Venezia Mestre.
- **Conegliano [junction]:** 1.9 km east of the station, for Ponte nelle Alpi-Polpet. No split at Conegliano itself.
- **Monfalcone:** **[east junction]**, 1.6 km west of the station, for the lines from Gorizia and Cervignano, and **[north junction]** and **[west junction]** for the curve between them.
- **Cervignano [west junction]** and **[north junction]:** for the curve between Palmanova and Torviscosa, whose last trains ran in 2026.
- **Bivio d'Aurisina [junction]:** for Villa Opicina.
- **Castelfranco Veneto, Cittadella, Camposampiero, Treviso, Padova, Udine, Legnago, Cerea, Nogara and Rovigo:** at the stations, each line on its own track where there is one.
- **Not split:** at Merano - Meran, Feltre, Belluno, Carnia and Este, where only the number of trains changes.

### Types decided

- **Heritage & tourist:** Himmelfahrt - L'Assunta - Klobenstein - Collalbo (Rittner Bahn).
- **Special:** Maniago - Gemona del Friuli, for historic trains on about 10 days a year.
- **Inactive:** Udine - Cividale del Friuli, and the curve at Cervignano.
- **Regular, in summer alone:** the curve at Verona for the train Brescia - Pesaro, and the one at Monfalcone for a train Cervignano - Udine.

### No routes for

- **The way round Udine through the yard:** a few trains a day between Udine and Gemona del Friuli take it. The user note of that route names it. Its curves to Gorizia and Cervignano may be used by diverted night trains.
- **The curves at Padova** to Monselice: diverted trains only, on days that nobody gives.
- **The third side of the triangle at Bivio d'Aurisina:** diverted night trains in July 2022.
- **Trieste Campo Marzio** and its two lines, round the city and to Villa Opicina: goods trains, or none. Trains to the railway museum are planned once it reopens.
- **The mine trains** of Ridnaun and Prettau, and the park railways of Gardaland.
- **Historic trains on lines with regular trains,** as most of those in Friuli.
- **Yards and works sidings** have notes by place, and were not searched for by name.

### Open ends

None left: Brescia, Mantova and Poggio Rusco were joined with Lombardia, and Ferrara is in its table.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Spring 2027:** the high-speed line Brescia - Verona is to open. Its track is under construction in OSM.
- **Spring 2027:** whether the museum at Trieste Campo Marzio opens, and trains run to it.
- **Summer 2027:** the Riggertal link between Brixen - Bressanone and the Pustertal line.
- **Gorizia Centrale - Šempeter pri Gorici [junction]** (approved) shares 1.2 km of track with the line from Monfalcone, as Gorizia has no better track for either.

## Lombardia

EGTRE, the timetable, museum and miniature track in OSM, the atlas (maps 80 and 81) and the web were gone through. Of the 148 routes 146 are regular, 4 of them inactive, 1 is heritage and 1 is special. The part goes past its border to the first proper split: Novara, Vercelli, Casale Monferrato, Alessandria, Tortona, Torino Stura, Piacenza, Fidenza, Parma, Modena and Ferrara.

### Where lines are split

- **Milano Centrale:** each line has its own platform track. North of it are **Milano Greco Pirelli [south junction]** and **[west junction]**, and **Milano Lambrate [junction]**, for the lines from Milano Porta Garibaldi, Milano Certosa and Monza that cross one another there. The line from Milano Greco Pirelli is split at Milano Lambrate [junction] too, and one route covers all the tracks from there to Milano Lambrate, 2.1 km (decided on 31 December 2026).
- **Milano Porta Garibaldi:** two stations, (superficie) and (passante), 100 m apart. The suburban line through the city runs from Milano Lancetti by (passante) to Milano Porta Vittoria. The trains between Milano Centrale and Malpensa Aeroporto take the link from (superficie) to Milano Bovisa Politecnico.
- **Milano Certosa [junction]:** where the curve from Milano Villapizzone joins the line from Milano Certosa. Most regional trains between Milano Porta Garibaldi and Milano Lambrate go round this way. The feed doesn't say so: those that take 14 minutes or more do, and those that take up to 13 use the direct line by Milano Greco Pirelli [south junction].
- **Milano Forlanini:** Milano Lambrate - Milano Rogoredo runs through beside it on its own tracks. The S9 and the trains that stop there use another line, Milano Lambrate - Milano Forlanini (decided on 31 December 2026).
- **Segrate [junction]:** where the lines from Milano Lambrate and Milano Forlanini join.
- **Rho Fiera:** where the high-speed line to Torino parts from the old one.
- **Pozzuolo Martesana [junction]:** the fast line and the old line to Treviglio run side by side from Pioltello-Limito to here, 10 km, share the route from Segrate [junction], and part 0.6 km before the station.
- **Cassano d'Adda [junction]** and **Treviglio [junction]:** where the high-speed line, the line to Bergamo and the old line part.
- **Villasanta Parco:** for Molteno. One route covers both lines from Monza, though the trains to Carnate-Usmate don't stop there (decided on 31 December 2026).
- **Ospitaletto-Travagliato [junction]:** the eastern end of the high-speed line from Milano.
- **Borgolombardo:** the high-speed line to Bologna and the old line part 0.7 km south of it. They run some 1 km apart round Melegnano, meet again and part for good at **San Zenone al Lambro [junction]**, 1 km before the station. Both routes between the two have the same From and To, and their notes tell them apart.
- **Piacenza [west junction]** and **[north junction]:** the link from the high-speed line to Piacenza, used by a few trains a day.
- **Vercelli [junction]** and **Parma [junction]:** outside the stations, for the lines to Mortara and Suzzara.
- **Pavia:** the lines from Bressana Bottarone and Cava-Carbonara each run through to the station, side by side for the last 1.1 km (decided on 31 December 2026).
- **Castellanza [junction]**, **Sacconago [east junction]**, **[west junction]** and **[south junction]**, **Gallarate [junction]** and **Arcisate [junction]:** the lines round Malpensa Aeroporto and to Varese.
- **Castelvetro:** the Special route to Piacenza splits Cremona - Fidenza.
- **Varese and Varese Nord:** 250 m apart, and passengers change between them on foot. Each line is split at its own station (decided on 31 December 2026).
- **Laveno-Mombello:** split there too, for the station Laveno Mombello Lago 0.7 km away, where the other line ends (decided on 31 December 2026).
- **Not split:** where only the number of trains changes, as at Luino and Iseo.

### Types decided

- **Heritage & tourist:** Palazzolo sull'Oglio - Paratico-Sarnico (Sebino Express).
- **Special:** Piacenza - Castelvetro, for one diverted train between Bergamo and Pisa on 8 days.
- **Inactive:** Como Camerlata - Merone - Molteno (until summer 2029), Ponte San Pietro - Bergamo (December 2027), and Bozzolo - Mantova (second half of 2028). Milano San Cristoforo - Milano Porta Genova, closed for good on 14 December 2025, has no route (decided on 31 December 2026).
- **Regular, before its trains start:** Sacconago [west junction] - Sacconago [south junction], for the S50 from 1 March 2027.
- **OSM error:** Bergamo - Palazzolo sull'Oglio. A piece of track east of Bergamo is missing.

### No routes for

- **Cucciago - Chiasso** round Como, and **Laveno Mombello - Sesto Calende** with its curve: diverted trains, on days that nobody gives for 2027.
- **The Valmorea line** from Malnate Olona: its tourist trains have not run in Italy for years.
- **The line to the airport of Bergamo:** under construction, to open in 2028.
- **Second tracks and curves in Milano** beside those with routes, and the links of trains to Lodi beside the old line at Tavazzano.
- **Light rail from Bergamo** to Albino, on an old railway, and to Villa d'Almè.
- **Miniature and mine railways** (Leolandia at Capriate San Gervasio, Novegro, Varese, Rovetta, Schilpario), and the Tracciolino, now a path.
- **Historic trains on lines with regular trains,** such as the Besanino, Lario and Laveno Express.
- **Yards and works sidings** have notes by place, and were not searched for by name.

### Open ends

| End                      | Point             | The line that ends there                              | For            |
| ------------------------ | ----------------- | ----------------------------------------------------- | -------------- |
| Arona                    | 8.55928,45.75550  | from Gallarate [junction]                             | North-west     |
| Novara                   | 8.62481,45.45129  | from Rho, and from Mortara                            | North-west     |
| Novara Nord              | 8.62696,45.45234  | from Saronno                                          | North-west     |
| Torino Stura             | 7.71349,45.12202  | the high-speed line from Rho Fiera                    | North-west     |
| Vercelli [junction]      | 8.44122,45.33846  | from Mortara                                          | North-west     |
| Casale Monferrato        | 8.46011,45.13400  | from Mortara                                          | North-west     |
| Alessandria              | 8.60732,44.90863  | from Torreberetti                                     | North-west     |
| Tortona                  | 8.86182,44.90014  | from Voghera                                          | North-west     |
| Piacenza                 | 9.70626,45.05209  | from Broni, Piacenza [north junction] and Castelvetro | Emilia-Romagna |
| Piacenza [west junction] | 9.70268,45.11489  | the high-speed line from San Zenone al Lambro         | Emilia-Romagna |
| Fidenza                  | 10.06316,44.86781 | from Castelvetro                                      | Emilia-Romagna |
| Parma                    | 10.32853,44.81008 | from Parma [junction]                                 | Emilia-Romagna |
| Modena                   | 10.92899,44.65364 | from Suzzara                                          | Emilia-Romagna |
| Poggio Rusco             | 11.12489,44.98183 | from Nogara, Suzzara and Ferrara, on to Mirandola     | Emilia-Romagna |
| Ferrara                  | 11.60358,44.84301 | from Poggio Rusco, and from Rovigo                    | Emilia-Romagna |

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **March 2027:** the lines round Malpensa Aeroporto. The S50 changes its way on 1 March, and the timetable from then on isn't published yet.
- **Early 2027:** the days of the diverted trains by Laveno Mombello - Sesto Calende and Cucciago - Chiasso, if any are given.
