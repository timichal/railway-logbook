# The rest of Europe

Read with `README.md` and `BRIEF.md`. The plan for every country after Sweden, proposed by the AI on 29 December 2026. The order of the countries is the admin's: first those that were mapped in the old database, then the others by how much of them was, the United Kingdom and Ireland last.

**40 parts, one session each**, in the order below. Norway (`NORWAY.md`), Finland (`FINLAND.md`), Luxembourg (`LUXEMBOURG.md`), Belgium (`BELGIUM.md`), the Netherlands (`NETHERLANDS.md`), Switzerland (`SWITZERLAND.md`) and Italy (`ITALY.md`) are made. France (`FRANCE.md`) is begun: Grand Est, Hauts-de-France, Île-de-France, Bourgogne-Franche-Comté with Centre-Val de Loire, Auvergne-Rhône-Alpes, Provence-Alpes-Côte d'Azur, Occitanie and Corse, and Nouvelle-Aquitaine are made, and next is Normandie, Bretagne and Pays de la Loire, its last part.

| Country        | Parts | Old routes | Expected routes |
| -------------- | ----- | ---------- | --------------- |
| Norway         | 1     | 65         | 70 to 80        |
| Finland        | 1     | 54         | 60 to 70        |
| Luxembourg     | 1     | 22         | 25 to 30        |
| Belgium        | 2     | 261        | 250, made       |
| Netherlands    | 2     | 163        | 162, made       |
| Switzerland    | 4     | 411        | 447, made       |
| Italy          | 8     | 457        | 777, made       |
| France         | 8     | 336        | 765 to 915      |
| Spain          | 3     | 99         | 325 to 405      |
| Portugal       | 1     | none       | 60 to 80        |
| United Kingdom | 8     | none       | 730 to 915      |
| Ireland        | 1     | none       | 45 to 60        |
| **Together**   | 40    | 1,868      | 3,700 to 4,400  |

- **Old routes** are those that start in the part, counted in `railmap_prod` for this plan alone. They show how much work a part is, never what to enter.
- **Expected routes** are an estimate: a little over the old number where a region was mapped, as in the finished countries, and elsewhere from the length of its lines and the number of its stations, compared with finished countries. The regions without old routes are the least certain.
- **The size of a part** is what worked in Germany and Sweden: some 70 to 140 routes. If a part turns out much bigger once its timetable is loaded, split it and change the table here.
- **A country's first session** also finds its timetable, writes the country's own file (`NORWAY.md`) with its table of parts from here, and adds the feed to the list in `README.md`. From then on that file is the plan for the country.
- **Areas** are the regions joined, from Nominatim, saved in `data/areas/` under the name given here. They are not made yet.
- **Each part starts from the open ends** of its finished neighbours. Many border routes are made already (`BE`, `CH`, `FR`, `IT`, `LU`, `NL` and `NO.json`).

## The parts

### Belgium

|     | Part                                                             | Old routes | Expected  | Area      |
| --- | ---------------------------------------------------------------- | ---------- | --------- | --------- |
| 1   | East: Luxembourg, Liège, Namur, Limburg, both Brabants, Brussels | 121        | 128, made | `BE-east` |
| 2   | West: Antwerpen, Oost- and West-Vlaanderen, Hainaut              | 140        | 122, made | `BE-west` |

### Netherlands

|     | Part                                                                                           | Old routes | Expected | Area      |
| --- | ---------------------------------------------------------------------------------------------- | ---------- | -------- | --------- |
| 1   | East: Groningen, Friesland, Drenthe, Overijssel, Flevoland, Gelderland, Noord-Brabant, Limburg | 88         | 92, made | `NL-east` |
| 2   | West: Utrecht, Noord- and Zuid-Holland, Zeeland                                                | 75         | 70, made | `NL-west` |

### Switzerland

|     | Part                                                                                                                      | Old routes | Expected  | Area           |
| --- | ------------------------------------------------------------------------------------------------------------------------- | ---------- | --------- | -------------- |
| 1   | North: Basel (both), Aargau, Zürich                                                                                       | 89         | 118, made | `CH-north`     |
| 2   | East: Schaffhausen, Thurgau, St. Gallen, both Appenzells, Glarus, Graubünden, Luzern, Zug, Schwyz, Uri, Ob- and Nidwalden | 110        | 103, made | `CH-east`      |
| 3   | Middle: Bern, Solothurn, Jura, Neuchâtel, Fribourg                                                                        | 125        | 130, made | `CH-middle`    |
| 4   | South-west: Vaud, Genève, Valais, Ticino                                                                                  | 87         | 96, made  | `CH-southwest` |

### Italy

|     | Part                                                           | Old routes | Expected  | Area                |
| --- | -------------------------------------------------------------- | ---------- | --------- | ------------------- |
| 1   | North-east: Friuli-Venezia Giulia, Veneto, Trentino-Alto Adige | 77         | 85, made  | `IT-northeast`      |
| 2   | Lombardia                                                      | 131        | 148, made | `IT-lombardia`      |
| 3   | North-west: Piemonte, Valle d'Aosta, Liguria                   | 101        | 111, made | `IT-northwest`      |
| 4   | Emilia-Romagna and Marche                                      | 73         | 64, made  | `IT-emilia-marche`  |
| 5   | Toscana and Umbria                                             | 75         | 94, made  | `IT-toscana-umbria` |
| 6   | Lazio, Abruzzo, Molise                                         | none       | 68, made  | `IT-lazio-abruzzo`  |
| 7   | Campania, Basilicata, Puglia                                   | none       | 128, made | `IT-south`          |
| 8   | Calabria, Sicilia, Sardegna                                    | none       | 79, made  | `IT-islands`        |

### France

|     | Part                                            | Old routes | Expected  | Area                 |
| --- | ----------------------------------------------- | ---------- | --------- | -------------------- |
| 1   | Grand Est                                       | 87         | 118, made | `FR-grand-est`       |
| 2   | Hauts-de-France                                 | 42         | 112, made | `FR-hauts-de-france` |
| 3   | Île-de-France                                   | none       | 146, made | `FR-ile-de-france`   |
| 4   | Bourgogne-Franche-Comté and Centre-Val de Loire | 27         | 127, made | `FR-centre`          |
| 5   | Auvergne-Rhône-Alpes                            | 87         | 123, made | `FR-rhone-alpes`     |
| 6   | Provence-Alpes-Côte d'Azur, Occitanie, Corse    | 91         | 98, made  | `FR-south`           |
| 7   | Nouvelle-Aquitaine                              | 2          | 88, made  | `FR-aquitaine`       |
| 8   | Normandie, Bretagne, Pays de la Loire           | none       | 90 to 110 | `FR-west`            |

### Spain

|     | Part                                                                                | Old routes | Expected   | Area       |
| --- | ----------------------------------------------------------------------------------- | ---------- | ---------- | ---------- |
| 1   | East: Cataluña, Aragón, Comunitat Valenciana, Illes Balears                         | 96         | 110 to 135 | `ES-east`  |
| 2   | North: País Vasco, Navarra, La Rioja, Cantabria, Asturias, Galicia, Castilla y León | 2          | 115 to 145 | `ES-north` |
| 3   | Centre and south: Madrid, Castilla-La Mancha, Extremadura, Andalucía, Murcia        | 1          | 100 to 125 | `ES-south` |

### United Kingdom

|     | Part                                                          | Old routes | Expected   | Area                |
| --- | ------------------------------------------------------------- | ---------- | ---------- | ------------------- |
| 1   | South East England, with Kent, Sussex, Hampshire, Oxfordshire | none       | 105 to 130 | `GB-southeast`      |
| 2   | London                                                        | none       | 80 to 105  | `GB-london`         |
| 3   | South West England                                            | none       | 70 to 90   | `GB-southwest`      |
| 4   | East of England and East Midlands                             | none       | 105 to 130 | `GB-east`           |
| 5   | Wales and West Midlands                                       | none       | 110 to 140 | `GB-wales-midlands` |
| 6   | North West England, and the Isle of Man                       | none       | 80 to 100  | `GB-northwest`      |
| 7   | North East England, Yorkshire and the Humber                  | none       | 90 to 110  | `GB-northeast`      |
| 8   | Scotland                                                      | none       | 90 to 110  | `GB-scotland`       |

**In one part each:** Norway, Finland, Luxembourg, Portugal, and Ireland with Northern Ireland, whose lines are one network with Ireland's. Its routes go into `GB.json`, and the area `GB-NIR` keeps them apart from Great Britain.

## Look out for

- **Lines without a usage in OSM.** The last list of `lab todo` shows only main, branch and tourist track. Corsica's railway has no usage at all, and parts of Abruzzo, Sardegna, the Comunitat Valenciana and Auvergne lack it too: look for them in the list of clusters.
- **Italy's timetable** (`it`, see `ITALY.md`) has Trenitalia, Trenord, Trenitalia Tper, the north-east's operators, and since part 7 Italo, EAV and Puglia's and Basilicata's railways.
- **Portugal** starts from scratch: the first try at it was thrown away (decided on 23 December 2026).
- **Île-de-France and London** are cities like Berlin: many lines side by side, and rapid transit that shares track with trains. Settle the rules at the start, as for Berlin in `GERMANY.md`.

## The Isle of Man

The admin wants its heritage and tourist railways too (29 December 2026). They are made with North West England. It is no country of the app yet, and OSM's borders give its stations the code `IM`, so its routes would be under no country in the filter. Before they are entered, `IM` goes into `SUPPORTED_COUNTRIES`, and into `src/scripts/addNewCountries.ts`, which ticks new countries for people who had them all.

## Not in the plan

Every country of the app (`SUPPORTED_COUNTRIES`) is either finished or above. The map also has the track of these, which are no countries of the app:

- **Jersey and Guernsey:** next to nothing.
- **Monaco and Liechtenstein:** only a piece of a line through each. Monaco's was made with the south of France (Nice-Ville - Menton - Garavan), Liechtenstein's was made with Austria (Buchs SG - Feldkirch Tosters).
