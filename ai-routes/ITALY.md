# Italy

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Italy are in `data/egtre/pages/`, one for each region ("Italy (Veneto).wiki").

|     | Part                                                           | Area                | Routes     | State              |
| --- | -------------------------------------------------------------- | ------------------- | ---------- | ------------------ |
| 1   | North-east: Friuli-Venezia Giulia, Veneto, Trentino-Alto Adige | `IT-northeast`      | 85         | Done, all approved |
| 2   | Lombardia                                                      | `IT-lombardia`      | 135 to 150 |                    |
| 3   | North-west: Piemonte, Valle d'Aosta, Liguria                   | `IT-northwest`      | 105 to 120 |                    |
| 4   | Emilia-Romagna and Marche                                      | `IT-emilia-marche`  | 80 to 90   |                    |
| 5   | Toscana and Umbria                                             | `IT-toscana-umbria` | 85 to 95   |                    |
| 6   | Lazio, Abruzzo, Molise                                         | `IT-lazio-abruzzo`  | 60 to 80   |                    |
| 7   | Campania, Basilicata, Puglia                                   | `IT-south`          | 95 to 120  |                    |
| 8   | Calabria, Sicilia, Sardegna                                    | `IT-islands`        | 75 to 95   |                    |

Eleven more were made with the neighbours, from Austria, Slovenia and Switzerland to the first station in Italy.

## The timetable

`data/gtfs/it` is made by `tools/italianFeed.mjs` out of four feeds, looked up on 30 December 2026:

| Feed               | What it has                                         | Until            | Where from                                                                                             |
| ------------------ | --------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------ |
| Trenitalia         | its own trains, no excursions                       | 12 June 2027     | https://raw.githubusercontent.com/deryclem/trenitalia-gtfs/refs/heads/main/gtfs-trenitalia.zip (CC BY) |
| STA (Südtirol)     | every train there                                   | 11 December 2027 | https://files.mobilitydatabase.org/mdb-3573/latest.zip                                                 |
| Trentino Trasporti | Trento - Mezzana                                    | 25 June 2027     | https://www.trentinotrasporti.it/opendata/google_transit_extraurbano_tte.zip                           |
| Austria            | the trains of ÖBB, DB and FUC that go on into Italy | 11 December 2027 | `data/gtfs/at`                                                                                         |

- **Not in it:** Italo, Trenord's own trains (Milano - Brescia - Verona every hour, and nearly all of Lombardia) and Venezia Mestre - Adria.
- `searchItaly.mjs` looks up single lines on lefrecce.it, one at a time. It gave the trains to Adria.
- **The summer of 2027** isn't published. Lines with trains in summer alone rest on 2026.
- For Lombardia, Trenord's feed has to be added to the tool.

## Closures of 2027

| Line                                 | Without trains                                                                                  |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Bassano del Grappa - Primolano       | 13 December 2026 to 30 June 2027                                                                |
| Ponte nelle Alpi-Polpet - Calalzo    | 4 April to 12 June, and 12 September to 11 December 2027                                        |
| Treviso Centrale - Montebelluna      | 12 April to 16 May 2027                                                                         |
| Feltre - Belluno                     | 3 May to 5 September 2027                                                                       |
| Carnia - Tarvisio Boscoverde         | 26 May to 9 July 2027. RFI has proposed to start on 2 June. The night trains run by the Brenner |
| Conegliano - Ponte nelle Alpi-Polpet | 12 September to 11 December 2027                                                                |
| Udine - Cividale del Friuli          | since 20 May 2024, without a date for the return                                                |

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

| End          | Point             | The line that ends there                                  | For            |
| ------------ | ----------------- | --------------------------------------------------------- | -------------- |
| Brescia      | 10.21289,45.53230 | from Verona Porta Nuova [west junction]                   | Lombardia      |
| Mantova      | 10.78320,45.15877 | from Verona Porta Nuova [south junction], and from Nogara | Lombardia      |
| Poggio Rusco | 11.12472,44.98183 | from Nogara                                               | Lombardia      |
| Ferrara      | 11.60358,44.84301 | from Rovigo                                               | Emilia-Romagna |

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Spring 2027:** the high-speed line Brescia - Verona is to open. Its track is under construction in OSM.
- **Spring 2027:** whether the museum at Trieste Campo Marzio opens, and trains run to it.
- **Summer 2027:** the Riggertal link between Brixen - Bressanone and the Pustertal line.
- **Gorizia Centrale - Šempeter pri Gorici [junction]** (approved) shares 1.2 km of track with the line from Monfalcone, as Gorizia has no better track for either.
