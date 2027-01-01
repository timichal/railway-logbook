# Italy

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Italy are in `data/egtre/pages/`, one for each region ("Italy (Veneto).wiki").

|     | Part                                                           | Area                | Routes | State              |
| --- | -------------------------------------------------------------- | ------------------- | ------ | ------------------ |
| 1   | North-east: Friuli-Venezia Giulia, Veneto, Trentino-Alto Adige | `IT-northeast`      | 85     | Done, all approved |
| 2   | Lombardia                                                      | `IT-lombardia`      | 148    | Done, all approved |
| 3   | North-west: Piemonte, Valle d'Aosta, Liguria                   | `IT-northwest`      | 111    | Done, all approved |
| 4   | Emilia-Romagna and Marche                                      | `IT-emilia-marche`  | 64     | Done, all approved |
| 5   | Toscana and Umbria                                             | `IT-toscana-umbria` | 94     | Done, all approved |
| 6   | Lazio, Abruzzo, Molise                                         | `IT-lazio-abruzzo`  | 68     | Done, all approved |
| 7   | Campania, Basilicata, Puglia                                   | `IT-south`          | 128    | Done, all approved |
| 8   | Calabria, Sicilia, Sardegna                                    | `IT-islands`        | 79     | Done, all approved |

Eleven more were made with the neighbours, from Austria, Slovenia and Switzerland to the first station in Italy.

## The timetable

`data/gtfs/it` is made by `tools/italianFeed.mjs` out of the first five of these feeds, looked up on 30 and 31 December 2026. The last two are added to it by `tools/appendFeed.mjs`:

| Feed               | What it has                                         | Until            | Where from                                                                                             |
| ------------------ | --------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------ |
| Trenitalia         | its own trains, no excursions                       | 12 June 2027     | https://raw.githubusercontent.com/deryclem/trenitalia-gtfs/refs/heads/main/gtfs-trenitalia.zip (CC BY) |
| Trenord            | all its trains, with TILO's to Italy                | 11 December 2027 | https://www.dati.lombardia.it/download/3z4k-mxz9/application%2Fzip (CC BY 4.0, Regione Lombardia)      |
| STA (Südtirol)     | every train there                                   | 11 December 2027 | https://files.mobilitydatabase.org/mdb-3573/latest.zip                                                 |
| Trentino Trasporti | Trento - Mezzana                                    | 25 June 2027     | https://www.trentinotrasporti.it/opendata/google_transit_extraurbano_tte.zip                           |
| Austria            | the trains of ÖBB, DB and FUC that go on into Italy | 11 December 2027 | `data/gtfs/at`                                                                                         |
| EAV                | the railways round Napoli                           | 31 December 2027 | https://www.wimob.it/cfile/download.php?file=google-transit.zip (Italian Open Data Licence)            |
| Italo              | its own trains                                      | 12 June 2027     | https://raw.githubusercontent.com/deryclem/italo-gtfs/refs/heads/main/gtfs-italo.zip (CC BY 4.0)       |

- **Not in it:** the trains of Arenaways (Cuneo - Savigliano by Saluzzo) and SNCF's trains to Nice, whose user notes rest on news and EGTRE. Italo's were missing until part 7, so parts 1 to 6 were counted without them. Its trains Napoli - Benevento - Bari appear in it on few of the days that were counted.
- **Trenitalia Tper** (the regional trains of Emilia-Romagna, also Mantova - Modena, Suzzara - Parma, Suzzara - Ferrara and Cremona - Fidenza) and the other trains missing from Trenitalia's feed are read out of Trenitalia's timetable book, [In Treno Tutt'Italia](https://www.trenitalia.com/content/dam/trenitalia/allegati/info/orario-digitale/In_Treno_Orario_TuttItalia.pdf) (13 December 2026 to 12 June 2027): `inTreno.py <book.pdf> <tables.json>` reads its tables, and `inTreno.mts <tables.json> <gtfs folder> 2026-12-13 2027-06-12 --write` adds the trains to the feed, with ids that start with `6:`. `italianFeed.mjs` drops them, so run them again after it (see "After `italianFeed.mjs`"). The book leaves some trains out of some tables (Pianoro - Bologna Centrale has 56 each way, not 28): where the two directions differ much, look the line up with `searchItaly.mjs`. `inTreno.py` reads no table without a column of km: Torino - Ceres (105) and lines round Palermo (M95).
- **The other railways of the south** have no feed. `southItaly.py <folder of PDFs> <tables.json>` reads the posters of Ferrotramviaria (https://www.ferrotramviaria.it/web/guest/orari-e-percorsi), Ferrovie Appulo Lucane (https://ferrovieappulolucane.it) and Ferrovie del Gargano (https://www.ferroviedelgargano.com), and adds them to the tables that `inTreno.py` wrote, so `inTreno.mts` puts them in the feed with the rest. Ferrovie del Sud Est is in Trenitalia's book, on pages 2658 to 2678.
- **After `italianFeed.mjs`,** run in this order: `inTreno.py`, `southItaly.py`, `inTreno.mts … --write`, then `appendFeed.mjs ai-routes/data/gtfs/it 7 <EAV, unzipped> --agency=NA0004` and `appendFeed.mjs ai-routes/data/gtfs/it 8 <Italo, unzipped>`. The number starts the ids of the feed's trains.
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
| Ivrea - Pont-Saint-Martin             | since January 2024, to 24 January 2027                                                          |
| Pont-Saint-Martin - Aosta / Aoste     | since January 2024, to spring 2027                                                              |
| Breil-sur-Roya - Ventimiglia          | 26 November 2026 to 31 May 2027, after a storm                                                  |
| Genova, the underground line          | 30 March 2026 to about 30 January 2027                                                          |
| Genova Piazza Manin - Vicomorasso     | 6 September 2024 to the end of 2027                                                             |
| Domodossola - Arona                   | 13 June to 22 July 2027. By Omegna the trains run                                               |
| Iselle di Trasquera - Domodossola     | weekdays 10:15 to 13:15 until 24 April, and 3 to 22 July 2027                                   |
| San Benedetto Sambro - Vernio         | 3 May to 31 July 2027. Pianoro - Prato also has 4 hours without trains on many weekdays         |
| Ferrara - Codigoro                    | 15 June 2026 to 15 September 2027                                                               |
| Bologna Centrale - Budrio             | since 11 December 2022 as far as Bologna Roveri, and 1 February 2026 beyond, to February 2027   |
| Lavezzola - Lugo - Granarolo Faentino | since May 2023, without a date for the return                                                   |
| Firenze Rifredi - the next stations   | 27 to 28 February 2027, for 12 hours                                                            |
| Città di Castello - Sansepolcro       | since September 2017, to 2030                                                                   |
| Perugia Ponte San Giovanni - Terni    | since September 2017, without a date for the return                                             |
| Francavilla al Mare - San Severo      | 9 to 17 January 2027, with San Vito-Lanciano - Lanciano                                         |
| Cassino - Napoli, high-speed line     | 18 January to 1 February 2027, from the junction south of Cassino to Napoli Afragola            |
| Roma Tuscolana - Roma Tiburtina       | 22 weekends in 2027                                                                             |
| Villa Literno - Napoli Campi Flegrei  | 13 December 2026 to 11 April 2027                                                               |
| Caserta - Benevento - Foggia          | 25 January to 1 February 2027. Read from the timetable data alone, no announcement found        |
| Cancello - Benevento                  | since 2021, to July 2027                                                                        |
| Mercato San Severino - Benevento      | since December 2021, perhaps to summer 2027                                                     |
| Volla - San Giorgio a Cremano         | to summer 2027                                                                                  |
| Napoli Porta Nolana - Volla           | since July 2024, without a date for the return                                                  |
| Melfi - Rocchetta                     | since June 2024, to December 2027                                                               |
| Francavilla Fontana - Novoli          | since June 2024, without a date for the return                                                  |
| Putignano - Francavilla Fontana       | to 6 or 7 March 2027, with Maglie - Otranto on weekdays                                         |
| Nardò Centrale - Casarano             | without a date for the return                                                                   |
| San Nicola - Genzano                  | since 1 January 2027, without a date for the return                                             |
| Andria - Barletta                     | to early 2027                                                                                   |
| Cagnano Varano - Peschici Calenella   | to 13 June 2027 at the least                                                                    |
| Avezzano - Roccasecca                 | in 2027, dates not yet given                                                                    |
| Interporto d'Abruzzo - Scafa          | in 2027, dates not yet given                                                                    |
| Montebello - Morlupo - Capena         | since 23 June 2025. It was to end in December 2026, and has no new date                         |
| Bojano - Campobasso                   | since 14 June 2020, to 2028                                                                     |
| Campobasso - Termoli                  | since March 2023. The works were to end in December 2026, and no return is known                |
| Paola - Castiglione Cosentino         | to 27 January 2027, with the trains to Cosenza and Sibari that use it                           |
| Bicocca - Siracusa, and Caltagirone   | to the end of January 2027                                                                      |
| Aragona - Canicattì, and Caltagirone  | buses from 15 May 2027 in the data, no announcement found                                       |
| Palermo Centrale - Notarbartolo       | 18 to 27 January 2027                                                                           |
| Piane Crati - Rogliano                | since February 2026. To end in March 2027, perhaps later in the year                            |
| Madonna di Porto - Catanzaro Città    | since October 2026, without a date for the return                                               |
| Soveria Mannelli - Madonna di Porto   | since July 2023. It was to end in December 2026, and has no new date                            |
| Linguaglossa - Riposto                | since October 2025, without a date for the return                                               |
| Decimomannu - Iglesias and Carbonia   | 1 July 2025 to 31 March 2027                                                                    |
| Ozieri-Chilivani - Porto Torres       | nine months from 1 April 2027                                                                   |
| Monserrato - Senorbì                  | since December 2025. It was to end in summer 2026, and has no new date                          |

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

None left: Brescia, Mantova and Poggio Rusco were joined with Lombardia, and Ferrara with Emilia-Romagna.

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

None left: Piacenza, Fidenza, Parma, Modena, Poggio Rusco and Ferrara were joined with Emilia-Romagna.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **March 2027:** the lines round Malpensa Aeroporto. The S50 changes its way on 1 March, and the timetable from then on isn't published yet.
- **Early 2027:** the days of the diverted trains by Laveno Mombello - Sesto Calende and Cucciago - Chiasso, if any are given.

## The north-west

EGTRE, the timetable, museum, narrow-gauge and tourist track in OSM, the atlas (maps 80 and 81) and the web were gone through. Of the 111 routes 105 are regular, 2 of them inactive, 1 is heritage and 5 are special. The part goes past its border to Modane, Menton - Garavan and Breil-sur-Roya in France, and to Viareggio and Aulla Lunigiana in Toscana.

### Where lines are split

- **Cuzzago [junction]:** the lines from Domodossola to Milano and to Novara run side by side from Vogogna Ossola to here, 5.7 km, and share a route. North of Vogogna Ossola each has a line of its own, by Beura and by Villadossola.
- **Novara [west junction]** and **Novara [east junction]:** the link past the station, used by diverted trains only, splits the high-speed line and the line to Milano. The line to Mortara runs beside that one and splits there too.
- **Vignale:** for Arona, Omegna and Varallo Sesia, 3 km before Novara.
- **Casale Monferrato [junction]:** 2 km north of the station, where the lines to Castelrosso and Mortara part.
- **Torino:** **Torino Crocetta [junction]**, **Torino Zappata [junction]** and **Torino San Paolo [junction]** between Torino Porta Susa, Torino Porta Nuova, Torino Lingotto and the line to Bussoleno. The second way from Torino Lingotto to Torino Porta Susa, by a flyover, has a note.
- **Torino Stura:** for the high-speed line to Rho Fiera and the old line by Settimo Torinese.
- **Cuneo [junction]:** north of the station, for Fossano and Saluzzo. The route from Limone Piemonte runs through Cuneo to it.
- **Alessandria [junction]** and **Tortona [junction]:** the lines between Alessandria, Tortona and Novi Ligure part here, and two of them share the track into each station.
- **Arquata Scrivia - Ronco Scrivia** and **San Giuseppe di Cairo - Savona:** two lines each between the same stations, told apart by their notes.
- **Genova:** **Genova Fegino [junction]**, **Genova Bersaglio [junction]**, **Genova Rivarolo [junction]** and **Genova Polcevera [junction]** for the two lines from Ronco Scrivia, the lines from Ovada and Voltri, and the links between them. Genova Polcevera [junction] is the point south of Genova Rivarolo where all the lines have come together. One route runs from there to Genova Sampierdarena, and those north of it share some track (decided on 31 December 2026). The coast line is split at Genova Cornigliano, for the summer trains that leave out Genova Sampierdarena. Genova Piazza Principe and Genova Piazza Principe sotterranea are two stations.
- **Santo Stefano di Magra [junction]**, Vezzano Ligure and Arcola: a triangle, each side a route.
- **Casella Deposito:** the trains reverse there.
- **Not split:** at Salbertrand and Riomaggiore, where the two tracks run apart for some kilometres and meet again.

### Types decided

- **Heritage & tourist:** Sassi - Superga, a rack railway to a basilica on a hilltop, though it runs by the timetable nearly all year (decided on 31 December 2026).
- **Special:** Ceva - Ormea, Varallo Sesia - Vignale, Chivasso - Asti and Castagnole delle Lanze - Nizza Monferrato, for historic trains on a few days a year. Novara [west junction] - Novara [east junction], for diverted trains on four days in April 2026.
- **Inactive:** Aosta / Aoste - Pont-Saint-Martin, and Genova Piazza Manin - Vicomorasso.
- **Regular, before its trains start:** Pont-Saint-Martin - Ivrea (25 January 2027) and the underground line in Genova (about 30 January 2027; decided on 31 December 2026).
- **Regular:** Granarolo - Genova Piazza Principe, a rack railway in the city, like Römerhof - Dolder in Zürich (decided on 31 December 2026).
- **OSM error:** Sassi - Superga, a tramway in OSM, like Liestal - Waldenburg.

### No routes for

- **Closed lines:** Alessandria - Ovada, Pont Canavese - Rivarolo Canavese, Cavallermaggiore - Bra, Oleggio - Sesto Calende and Aosta / Aoste - Pré-Saint-Didier have notes. Pinerolo - Torre Pellice, Cuneo - Mondovì, Santhià - Arona, Vercelli - Casale Monferrato and Alessandria - Nizza Monferrato have no track on the map.
- **The link at Ronco Scrivia** between the two lines from Genova: one historic train a year. Both lines run into the station, 1 km further on. A note is enough (decided on 31 December 2026).
- **The link Genova Voltri - Genova Borzoli:** freight only since August 2025.
- **The link at Livorno Ferraris** between the high-speed line and the old one: diverted trains, on days that nobody gives.
- **Historic trains on lines with regular trains:** the Ferrovia delle Meraviglie (Torino - Imperia), Milano - Alba, Torino - Ceres and the trains to Ovada.
- **Funiculars** (Genova, Biella, Mondovì, Saint-Vincent), and the mine trains of Cogne and Gambatesa.
- **Yards and works sidings** have notes by place, and were not searched for by name.

### Open ends

| End              | Point            | The line that ends there                 | For    |
| ---------------- | ---------------- | ---------------------------------------- | ------ |
| Modane           | 6.65907,45.19329 | from Bardonecchia                        | France |
| Menton - Garavan | 7.51724,43.78527 | from Ventimiglia                         | France |
| Breil-sur-Roya   | 7.51630,43.94406 | from Vievola and Ventimiglia, on to Nice | France |

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Spring 2027:** once trains run to Aosta / Aoste again, join its route with Pont-Saint-Martin - Ivrea and Ivrea - Chivasso, unless the trains change at Ivrea.
- **After 2030:** the Terzo Valico, the high-speed line Genova - Tortona, under construction.

## Emilia-Romagna and Marche

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 81 and 83) and the web were gone through. Of the 64 routes 56 are regular, 1 of them inactive and 1 with incomplete track, and 8 are special, 6 of them inactive. Three of the 64 are the second halves of routes of Lombardia that were split here. The part goes past its border to Aulla Lunigiana, Pistoia, Prato Centrale, Firenze Castello and Borgo San Lorenzo in Toscana, Foligno in Umbria and Giulianova in Abruzzo.

### Where lines are split

- **The high-speed line** Milano - Bologna is split where a link to the old line has a route: Piacenza [southeast junction] and Fidenza [north junction]. It is also split at Reggio Emilia AV Mediopadana, where the line to Guastalla passes under it.
- **Castelfranco Emilia - Bologna:** the high-speed line and the old line run 18 to 45 m apart for some 15 km and share a route, on the high-speed tracks, from **Castelfranco Emilia [junction]** on (decided on 31 December 2026). The junction serves as the link between the two lines, which two trains a day in each direction use, so the link has no route of its own. It is split at **Lavino [junction]**, where the line round Bologna leaves, and runs on to Bologna Centrale on the high-speed tracks, which lead to the platforms underground. Bologna Centrale is one station for both levels.
- **Bologna, the west side:** not split. The lines from Verona and Porretta Terme and the high-speed line run side by side for the last 5 km, and the trains from Padova to the platforms underground for 2 km, each on its own tracks to Bologna Centrale. That is over the 3 km of the rule, and fine here (decided on 31 December 2026).
- **Bologna, the north side:** at **Bologna Corticella [south junction]** the line from Ferrara parts for the platforms underground and on the surface. **Bologna Corticella [west junction]** is on the line round the city.
- **Bologna, the east side:** not split. The lines to Prato, Firenze and Rimini each have tracks and platforms of their own. The high-speed line and the line to Prato run side by side for 5.6 km, as far as Bologna San Ruffillo, and stay two routes (decided on 31 December 2026).
- **Fidenza [west junction]:** 3.4 km before Fidenza, where the link from the high-speed line joins the line from Castelvetro.
- **Piacenza [east junction]:** where the link to the high-speed line leaves the line to Castelvetro.
- **Guastalla:** for Reggio Emilia, on the line from Parma to Suzzara. The three splits of approved routes were decided on 31 December 2026.
- **Fornovo:** the lines from Fidenza and Parma each have a track into the station.
- **Ravenna:** the lines from Portomaggiore and Russi run side by side for 1.6 km. Not split before the station.
- **Albacina:** for Falconara Marittima and Civitanova Marche-Montegranaro. **Fabriano:** for Pergola.
- **Not split:** at Porretta Terme, where all trains end, at Lavezzola, Lugo and Granarolo Faentino, whose line has no trains, and at Ancona.

### Types decided

- **Special:** Pergola - Fabriano, for historic trains on 13 days of autumn 2026.
- **Special and inactive,** for diverted trains of 2026: the line round Bologna from Lavino [junction] and Calderara-Bargellino [junction] to Bologna Corticella (Milano and Verona to Venezia, January to August), Bologna Corticella [west junction] - Bologna Arcoveggio (regional trains, 18 to 29 August) and Piacenza [east junction] - Piacenza [southeast junction] (all high-speed trains, 10 to 17 August). They stay as routes, with the splits they make (decided on 31 December 2026).
- **Inactive:** Bologna Centrale - Budrio, until the line underground opens.
- **Incomplete track:** Ferrara - Codigoro. OSM has its new way into Ferrara as under construction.

### No routes for

- **Closed lines:** Lavezzola - Lugo - Granarolo Faentino, Portomaggiore - Dogato and Ancona - Ancona Marittima have notes. Fano - Urbino has no track on the map.
- **Links and curves for diverted trains,** on days that nobody gives: Parma and Modena between the high-speed line and the lines to Suzzara and Mantova, Bologna San Ruffillo to the high-speed line, and the line round Bologna by Bologna Fiere.
- **Second tracks** where the two of a line run apart: Ancona - Varano and Cattolica - Pesaro.
- **San Marino:** the Treno Bianco Azzurro, on less than 1 km.
- **The Marconi Express** in Bologna, a people mover, and the monorail at Rimini.
- **Historic trains on lines with regular trains:** the Porrettana Express.
- **Yards and works sidings** have notes by place, and were not searched for by name.

### Open ends

None left: Giulianova is joined.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **February 2027:** if trains run between Bologna Centrale and Budrio, join that route with Budrio - Portomaggiore.
- **September 2027:** once OSM has the new way into Ferrara, see how far the lines to Codigoro and Portomaggiore run side by side, and whether they need a split at Ferrara.
- **Spring 2027:** whether days are given for trains by the line round Bologna and to Bologna Arcoveggio. The works that caused them go on. The closures of summer 2027 weren't announced yet, and RFI usually closes the lines Bologna - Porretta Terme, Faenza - Borgo San Lorenzo and Fabriano - Falconara Marittima for some weeks.

## Toscana and Umbria

EGTRE (its page on the Direttissima too), the timetable, museum, narrow-gauge and tourist track in OSM, the atlas (maps 81, 83 and 84) and the web were gone through. Of the 94 routes 91 are regular and 3 special. The part goes past its border to Maccarese - Fregene, Viterbo Porta Fiorentina and Orte in Lazio and to Sulmona in Abruzzo.

### Where lines are split

- **The Direttissima** Firenze - Roma is split at every link to the old line, as each has trains in 2027: Figline Valdarno [north junction], Montevarchi-Terranuova [east junction], Arezzo [northwest junction] and [southwest junction], Montallese [north junction], Città della Pieve [south junction], Orvieto [north junction] and [southeast junction], Orte [northwest junction] and [south junction]. The old line is split at the other ends of the links. Every link keeps its route, also the ones with a single train (decided on 31 December 2026).
- **Signa:** the old line Montelupo-Capraia - San Donnino is split there, because the new line by Lastra a Signa is 3 km shorter. `lab check` lists it as split for nothing.
- **Lucca:** the ends lie 100 m east of the middle of the platforms. From there Aulla Lunigiana - Lucca is found up the valley, by some 170 m, and not by the coast. Don't move them back.
- **Firenze:** at **Firenze Rifredi [junction]** the line from Empoli parts for Firenze Castello. **Firenze Le Cure [junction]** and Firenze San Marco Vecchio are the triangle to Borgo San Lorenzo. Two lines run from Firenze Santa Maria Novella to Firenze Campo di Marte, each with its own routes: the southern by Firenze Le Cure [junction] for regional trains, and the northern for high-speed trains. The northern one joins the line from Firenze Rifredi by Firenze Statuto at **Firenze Statuto [junction]**, 0.4 km east of that station (decided on 31 December 2026). Firenze Castello - Firenze Rifredi - Firenze Santa Maria Novella lies on the tracks of the high-speed line, and Firenze Campo di Marte - Firenze Rovezzano on those of the Direttissima, the northern two of four, and the old line to Pontassieve starts beside it, on its own.
- **Pisa:** two ways from **Pisa Centrale [junction]** to Pisa Centrale, west and east of the airport. The lines from Viareggio and Pisa to Lucca meet at **Nozzano [junction]**.
- **Campiglia Marittima:** a triangle to Piombino, with a [north junction] and a [west junction]. Piombino is split, as the trains to Piombino Marittima turn round there.
- **Siena [junction]:** 3.4 km from Siena, where the lines to Chiusi and Monte Antico part. No switch joins them.
- **Attigliano-Bomarzo [north junction]:** 3.1 km from the station, where the lines from Orvieto and Viterbo part. One route goes on from there to Orte.
- **Montallese [south junction]:** where the link from the Direttissima joins the line from Siena to Chiusi.
- **Vada:** for the line by Collesalvetti.

### Types decided

- **Special:** Monte Antico - Asciano (Treno Natura, on about 10 days of 2026), Cecina - Volterra-Saline-Pomarance (Treno del Sale, in November) and Pisa Centrale - Vada by Collesalvetti, for a night train on 29 nights from 4 May to 11 June 2027.
- **Regular, though one night train a few times a month uses it:** Montallese [north junction] - Montallese [south junction].

### No routes for

- **Closed lines:** Città di Castello - Sansepolcro, Perugia Ponte San Giovanni - Terni and Firenze Cascine - Firenze Porta al Prato have notes.
- **The curve past Pisa Centrale** (binario Mezzaluna), for diverted trains on days that nobody gives.
- **Trains for workers alone:** Firenze Santa Maria Novella - Osmannoro.
- **Second tracks** where the two of a line or link run apart: Montevarchi-Terranuova, Arezzo, Montallese, Firenze Rovezzano, Firenze Castello and Firenze Rifredi.
- **The mine train of San Silvestro** and a monorail at Fortezza delle Verrucole. The funiculars, the Minimetrò in Perugia and the Pisa Mover have no note.
- **Historic trains on lines with regular trains:** the Porrettana Express, and those to Garfagnana and Faenza.
- **Yards and works sidings** have notes by place, and were not searched for by name.

### Open ends

None left: Maccarese - Fregene, Viterbo Porta Fiorentina, Orte, Orte [south junction] and Sulmona [west junction] are joined.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Spring 2027:** closures of summer 2027 weren't announced yet. In 2026 there were some at Firenze, Terni - Foligno, Terontola - Perugia and Perugia Ponte San Giovanni - Città di Castello, and on the Direttissima from 10 to 28 August. RFI also plans to close Firenze Rifredi - Firenze Santa Maria Novella for 18 hours, without a date.
- **2027:** whether trains return to Perugia Ponte San Giovanni - Terni, which was under renewal.
- **After 2027:** the second station of Firenze (Belfiore) and its tunnel, and a second track for Empoli - Siena and Pistoia - Lucca.

## Lazio, Abruzzo and Molise

EGTRE, the timetable, museum, narrow-gauge and tourist track in OSM, the atlas (map 84) and the web were gone through. Of the 68 routes 64 are regular, 2 of them inactive and 1 with an OSM error, 1 is heritage and 3 are special. The part goes past its border to San Severo in Puglia and to Vairano-Caianello, Villa Literno and Pignataro Maggiore [west junction] in Campania.

### Where lines are split

- **Roma, the main stations:** each line has a track of its own at Roma Termini, Roma Tiburtina, Roma Tuscolana and Roma Prenestina. The lines cross on flyovers between them, which `lab check` lists.
- **Roma Casilina [junction]:** where the lines to Ciampino and Campoleone part, for the trains from Roma Termini, Roma Tuscolana and Roma Tiburtina.
- **Settebagni - Roma Nomentana:** two routes, as the high-speed line and the old line by Nuovo Salario run apart in the middle. They run side by side for some 3 km from Settebagni. **Roma Nomentana - Roma Tiburtina** is one route for both.
- **La Rustica U.I.R.:** the high-speed line to Napoli and the line to Avezzano share a route from Roma Prenestina as far as there.
- **Roma San Pietro - Roma Trastevere:** two routes, as the fast line and the one by Quattro Venti run up to 200 m apart.
- **Anagni [junction]:** where the link from the high-speed line leaves for the old line by Cassino. The link runs beside the old line for 3 km as far as Sgurgola and has its own route.
- **Rocca d'Evandro:** at the **[west junction]** the old line parts for Venafro, Vairano-Caianello and the link to the high-speed line, which ends at the **[southeast junction]**. The route to Venafro starts on the second track, as the two lines run side by side for the first kilometre.
- **Sulmona:** a triangle with a [west junction] and a [north junction]. One train a day takes the curve, by Sulmona Santa Rufina.
- **Castel di Sangro and Carovilli-Roccasicura:** where the historic trains from Sulmona become fewer.
- **Morlupo - Capena and Montebello:** the ends of the closed part of the line Roma - Viterbo. Bojano is the same for Campobasso.

### Types decided

- **Heritage:** Sulmona - Castel di Sangro (Ferrovia dei Parchi), on most weekends of the year.
- **Special:** Castel di Sangro - Carovilli-Roccasicura and Carovilli-Roccasicura - Carpinone, for fewer of the same trains, and Città del Vaticano - Roma San Pietro, for a pilgrim train on 7 September 2025 and Saturday trains in 2023 (decided on 31 December 2026). The Vatican counts as Italy in the app.
- **Inactive:** Bojano - Campobasso and Montebello - Morlupo - Capena.
- **OSM error:** Cristoforo Colombo - Roma Porta San Paolo (Metromare), which OSM has as a metro. It counts as a railway (decided on 31 December 2026).

### No routes for

- **Closed lines** with notes: Campobasso - Termoli, Bosco Redole - Benevento, Priverno-Fossanova - Terracina, Formia - Gaeta, Orte - Capranica - Civitavecchia, and the Sangritana line from Fossacesia by Archi to Villa Santa Maria.
- **Roma Laziali - Centocelle - Giardinetti,** the narrow-gauge line, closed as far as Centocelle on 4 March 2026 and beyond in 2015. It is to come back as a tram line, so it has notes alone (decided on 31 December 2026).
- **The second curve Roma Tiburtina - Roma Prenestina,** between the high-speed lines, for diverted trains on days that nobody gives.
- **The curve at Venafro** between the lines to Rocca d'Evandro and Vairano-Caianello, without trains.
- **Second tracks** where the two of a line run apart: Orte, Roma Tiburtina, Roma Ostiense and Quattro Venti.
- **The museum at Colonna,** which gives no rides. The metro and the trams of Roma have no note.
- **Yards, ports and works sidings** have notes by place, and were not searched for by name.

### Open ends

None. All four were joined by part 7.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Spring 2027:** whether trains are back on Campobasso - Termoli, and whether Priverno-Fossanova - Terracina has a date. Closures of summer 2027 weren't announced yet.
- **January 2027:** Roma Pigneto, a new station between Roma Tuscolana and Roma Tiburtina, was to open on 12 January.
- **Later:** the line from Vigna Clara on to Tor di Quinto and Val d'Ala, and the tramway Formia - Gaeta.

## Campania, Basilicata and Puglia

EGTRE, the timetable, museum, narrow-gauge and tourist track in OSM, the atlas (maps 84 and 86) and the web were gone through. Of the 128 routes 124 are regular, 1 is heritage and 3 are special. 13 are inactive. The part goes past its border to Paola and Sibari in Calabria.

### Where lines are split

- **Napoli, the main stations:** the underground line has its route through Napoli Piazza Garibaldi from Villa Literno to **Napoli Gianturco**. The trains from Napoli Centrale join it there. **Traccia [junction]** is where the lines to Gianturco and Napoli Centrale come together, some 2 km northeast of them.
- **Napoli Porta Nolana:** the lines to Barra and to Volla [junction] both run to the terminus, each on its own tracks, without a split at Napoli Garibaldi (decided on 1 January 2027).
- **Casalnuovo:** a triangle of the high-speed lines, with a [north junction], [south junction] and [east junction]. The new line to Cancello by Napoli Afragola, opened on 1 July 2026, runs over it too.
- **Aversa:** a triangle with a [north junction] and a [west junction].
- **Maddaloni:** [west junction], [north junction] and [south junction], where the line to Benevento leaves the one from Caserta to Cancello.
- **Nocera Superiore [junction]:** where the link from the old line joins the high-speed line to Salerno. **Sarno [junction]** is where the line from Cancello joins it.
- **Volla [junction] and Vesuvio de Meis,** on the railways round Napoli: at the second the closed line Volla - San Giorgio a Cremano crosses the one to Poggiomarino, and trains of both stop.
- **Taranto:** a triangle with a [west junction], [north junction] and [northwest junction].
- **Bari:** a [west junction] and a [south junction], between which a curve avoids Bari Centrale. The narrow-gauge line and the one to the airport have tracks of their own all the way.
- **Potenza Superiore [junction]:** where the narrow-gauge line leaves the one from Avigliano Lucania, 0.4 km before Potenza Superiore and Potenza Santa Maria. Those are two stations, though side by side, so neither line is split there (decided on 1 January 2027).
- **Mungivacca - Putignano:** two routes, by Conversano and by Casamassima.
- **Bitonto [junction] - Fesca-San Girolamo [junction]:** two routes, by the airport and by Palese. The second starts some 15 m beyond the switch, as the approval would otherwise take it by the airport, which is shorter.
- **Foggia - Bari and San Severo - Peschici Calenella** are one route each. Barletta gets a split once trains run from there to Andria.

### Types decided

- **Heritage:** Avellino - Rocchetta Sant'Antonio-Lacedonia (Irpinia Express), on most Sundays of autumn. One route, though the trains reach Rocchetta only once or twice a year (decided on 1 January 2027).
- **Special:** Benevento - Fragneto Monforte, for the balloon festival in October, and two lines for diverted trains, both inactive: Bari [west junction] - Bari [south junction] (5 to 8 March 2026) and Gricignano-Teverola - Cancello (11 and 13 July 2026). Both keep their route (decided on 1 January 2027).
- **Inactive, trains gone for good or for long:** Rocchetta Sant'Antonio-Lacedonia - Cervaro [junction], since 13 December 2026, and the curve Taranto [northwest junction] - Taranto [north junction]. The others wait for works, see "Closures of 2027".
- **Sundays only:** Casarano - Gagliano-Leuca and Gallipoli - Casarano, where buses run on weekdays.

### No routes for

- **Closed lines** with notes: Rocchetta - Gravina - Gioia del Colle, Barletta - Spinazzola, Gravina - Genzano, San Nicola - Avigliano Lucania, Licola - Torregaveta, Sarno - Codola, Fragneto Monforte - Bosco Redole, Pomigliano d'Arco - Acerra, and the old line Napoli - Cancello by Casalnuovo.
- **Curves** with notes: Foggia between the lines to Benevento and Bari, Volla between Madonnelle and Casoria Arpino-Volla, Maddaloni from the freight yard towards Caserta, and Napoli Traccia, for diverted trains on days that nobody gives.
- **Second tracks** where the two of a line run apart, most of them in tunnels between Salerno and Paola.
- **Lines whose track is gone from our map:** Castellammare di Stabia - Gragnano and Sicignano - Lagonegro. The line Ferrandina - Matera is being built.
- **The metro of Salerno** runs beside the main line, whose route covers it.
- **Yards, ports and works sidings** have notes by place, and were not searched for by name.

### Open ends

None left. Paola and Sibari were joined with Calabria.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **February 2027:** whether the line Caserta - Foggia was closed at the end of January, and whether regional trains still run Metaponto - Sibari, which the data has only until 27 January.
- **Spring 2027:** what follows on the lines of Ferrovie del Sud Est, whose timetable ends on 31 March.
- **Later:** Barletta - Spinazzola, the tourist line Gioia del Colle - Spinazzola, and Licola - Torregaveta. None has a date.

## Calabria, Sicilia and Sardegna

EGTRE, the timetable, museum, narrow-gauge and tourist track in OSM, the atlas (maps 85, 87 and 88) and the web were gone through. Of the 79 routes 73 are regular, 5 are heritage and 1 is special. 4 are inactive, 3 are under repair with track missing in OSM, and 1 is an OSM error. The part starts from Paola and Sibari.

The railways without a feed were read from their own timetables: Ferrovie della Calabria, Ferrovia Circumetnea and ARST (https://app.arstspa.it/quadri/TCA.html, `TMA.html`, `TSS1.html` and `TSS2.html`). The site arst.sardegna.it refuses automated reading. The days of the Trenino Verde come from its booking calendar (https://www.treninoverde.com/CAL20/).

### Where lines are split

- **Between Paola and Cosenza:** two triangles at the ends of the Santomarco tunnel. In the west **San Lucido Marina [junction]** and **Pantani [junction]**, in the east **Settimo [junction]** and **Sant'Antonello [junction]**, with Castiglione Cosentino as the third corner. Each junction is on the switch from which a single track goes on, at Sant'Antonello 390 m north of where OSM has its name.
- **Rosarno - Eccellente [junction]:** two routes, the direct one and the one by Tropea.
- **Villa San Giovanni - Catanzaro Lido** is split at **Melito di Porto Salvo**, since the way by Lamezia is shorter and the approval would otherwise take it.
- **Catanzaro:** the narrow-gauge line has a station of its own at Catanzaro Lido, 160 m from the other. The new line from Germaneto joins it at **Dulcino**, where it has the west track and the line Catanzaro Città - Catanzaro Lido the east one. The split at Catanzaro Città stays until a date is known for the trains' return to Madonna di Porto (decided on 1 January 2027).
- **Cosenza Vaglio Lise - Rogliano** is one route, though buses run beyond Piane Crati: the trains are to return in 2027 (decided on 1 January 2027).
- **Patti-San Piero Patti - Terme Vigliatore:** two routes, the new line and the old one by Falcone. They run side by side for a little over 3 km, at both ends together.
- **Palermo:** the lines part at Palermo Guadagna and Palermo Brancaccio. The branch to Palermo Politeama has its route from Palermo Notarbartolo.
- **Fiumetorto [junction], Lercara [junction] and Valsavoia [junction]:** no station with trains near by.
- **Ozieri-Chilivani:** a [south junction] and a [west junction], 1.7 and 1.9 km from the station, as one train a day takes the curve between them.
- **Macomer and Sassari:** the narrow-gauge lines have tracks of their own beside the main line, and the lines of both are split there.
- **Isili - Senorbì** is one route, though fewer trains run beyond Mandas. It gets a split at Mandas once trains run to Sadali.

### Types decided

- **Regular:** the tracks to the train ferries at Villa San Giovanni and Messina, as intercity trains are put aboard with their passengers (decided on 1 January 2027).
- **Heritage:** the Trenino Verde (Bosa Marina - Macomer, Laconi - Isili, Lanusei - Arbatax, Tempio - Luras) and the Treno della Sila.
- **Special:** Porto Empedocle Centrale - Agrigento Bassa, for historic trains.
- **Inactive:** San Lucido Marina [junction] - Pantani [junction], which lost its trains in December 2026, and three lines with buses and no date for the return: Linguaglossa - Riposto, Santa Maria di Licodia Sud - Paternò and Senorbì - Monserrato.
- **Under repair:** Decimomannu - Villamassargia-Domusnovas - Iglesias and Carbonia Serbariu. OSM has the missing pieces as under construction.
- **OSM error:** Camigliatello Silano - San Nicola-Silvana Mansio, which OSM had as preserved and not as narrow-gauge track. The admin corrected it in OSM on 1 January 2027, so the route needs only a re-pick once newer map data is in.

### No routes for

- **Closed lines** with notes: Soveria Mannelli - Madonna di Porto, Rogliano - Soveria Mannelli, Mandas - Seui - Lanusei, Laconi - Sorgono, Sassari - Tempio, Luras - Palau, Noto - Pachino and Caltagirone - Gela. The last two and Rogliano - Soveria Mannelli have only their first stretch on our map.
- **Lines whose track is not on our map:** Alcamo Diramazione - Trapani by Milo, Alcantara - Randazzo, Gioia Tauro - Palmi and Cinquefrondi, Pedace - Camigliatello Silano, San Nicola-Silvana Mansio - San Giovanni in Fiore, and Catania Borgo - Paternò.
- **Mine trains** for guided tours, with notes: the Galleria Henry at Buggerru, and San Giovanni at Iglesias.
- **The metro of Cagliari,** which counts as city transport.
- **Second tracks** where the two of a line run apart, most of them on the coast between Sapri and Villa San Giovanni.
- **Yards, ports and works sidings** have notes by place, and were not searched for by name.

### Open ends

None. The part ends at the sea.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Early 2027:** whether trains run Mandas - Sadali again, which was planned for the end of 2026, or by March 2027 as far as Seui.
- **March 2027:** whether trains run Soveria Mannelli - Madonna di Porto again.
- **June 2027:** whether Alcamo Diramazione - Trapani by Milo reopens. OSM may have its track again by then.
- **Later:** Luras - Arzachena (works until December 2028), Alcantara - Randazzo and Noto - Pachino as tourist lines, and Rogliano - Soveria Mannelli.
