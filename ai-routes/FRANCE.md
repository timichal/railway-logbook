# France

Read with `README.md` and `BRIEF.md`. EGTRE's pages on France are in `data/egtre/pages/`, one for each region and one with general information.

|     | Part                                            | Area                 | Routes | State              |
| --- | ----------------------------------------------- | -------------------- | ------ | ------------------ |
| 1   | Grand Est                                       | `FR-grand-est`       | 118    | Done, all approved |
| 2   | Hauts-de-France                                 | `FR-hauts-de-france` | 112    | Done, all approved |
| 3   | Île-de-France                                   | `FR-ile-de-france`   | 146    | Done, all approved |
| 4   | Bourgogne-Franche-Comté and Centre-Val de Loire | `FR-centre`          | 126    | Done, all approved |
| 5   | Auvergne-Rhône-Alpes                            | `FR-rhone-alpes`     | 123    | Done, all approved |
| 6   | Provence-Alpes-Côte d'Azur, Occitanie, Corse    | `FR-south`           | 98     | Done, all approved |
| 7   | Nouvelle-Aquitaine                              | `FR-aquitaine`       | 88     | Done, all approved |
| 8   | Normandie, Bretagne, Pays de la Loire           | `FR-west`            | 88     | Done, all approved |

31 more were made with the neighbours, from Germany, Luxembourg, Belgium, Switzerland and Italy to the first station in France.

## The timetable

`data/gtfs/fr` is made out of seven feeds, the first three downloaded on 31 December 2026, the others on 1 and 2 January 2027:

| Feed                       | What it has                                                                               | Until                                   | Where from                                                                                                                                                               |
| -------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| SNCF                       | TGV, Intercités, TER of all regions, the foreign trains SNCF sells, and replacement buses | 30 June 2027                            | https://eu.ftp.opendatasoft.com/sncf/plandata/Export_OpenData_SNCF_GTFS_NewTripId.zip, from https://transport.data.gouv.fr/datasets/horaires-sncf (ODbL, to be credited) |
| Eurostar                   | its own trains                                                                            | 31 March 2027                           | https://integration-storage.dm.eurostar.com/gtfs-prod/gtfs_static_commercial_v2.zip                                                                                      |
| Trenitalia France          | Paris - Lyon - Milano, Paris - Marseille                                                  | 1 July 2027                             | https://thello.axelor.com/public/gtfs/gtfs.zip                                                                                                                           |
| Transilien                 | all its lines: RER A to E, H, J, K, L, N, P, R, U and V. No tram-trains                   | 30 January 2027                         | https://eu.ftp.opendatasoft.com/sncf/gtfs/transilien-gtfs.zip                                                                                                            |
| Transdev Rail Sud          | Marseille - Nice, its own trains                                                          | 17 July 2027                            | https://www.data.gouv.fr/fr/datasets/r/30782be6-90aa-40bb-940a-cb881a95ad26                                                                                              |
| Renfe                      | AVE Marseille and Lyon - Barcelona - Madrid                                               | 24 January 2027                         | https://ssl.renfe.com/gtransit/Fichero_AV_INT/Renfe_AVE_Int.zip                                                                                                          |
| Chemins de fer de la Corse | all its lines, one week of March 2026                                                     | 21 March 2027, by the dates given to it | https://static.data.gouv.fr/resources/gtfs-transport-horaires-chemins-de-fer-corse-1/20260303-151209/chemin-de-fer-de-la-corse.zip                                       |

Made with these commands, run with the zips in the folder of the command, and the last four feeds unzipped into `transilien/`, `transdev/`, `renfe/` and `corse/`:

```
node --max-old-space-size=8000 ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/fr --rail=FR:Line::546D29B5-FB72-4019-AF68-E23251A25790:,FR:Line::7DEDA169-CB7D-44BD-B486-B1049617B446:,FR:Line::c1be0e08-29ef-4c9a-9362-ffc94292f082: sncf.zip eurostar.zip trenitalia.zip
node ai-routes/tools/frenchFeed.mjs ai-routes/data/gtfs/fr
node --max-old-space-size=8000 ai-routes/tools/appendFeed.mjs ai-routes/data/gtfs/fr 4 transilien --routes=IDFM:C01731,IDFM:C01742,IDFM:C01741,IDFM:C01743,IDFM:C01730,IDFM:C01736,IDFM:C01737,IDFM:C01738,IDFM:C01739,IDFM:C01727,IDFM:C01740,IDFM:C01728,IDFM:C01729,IDFM:C02711
node --max-old-space-size=8000 ai-routes/tools/shortTrips.mjs ai-routes/data/gtfs/fr
node --max-old-space-size=8000 ai-routes/tools/appendFeed.mjs ai-routes/data/gtfs/fr 5 transdev
node --max-old-space-size=8000 ai-routes/tools/appendFeed.mjs ai-routes/data/gtfs/fr 6 renfe
node --max-old-space-size=8000 ai-routes/tools/appendFeed.mjs ai-routes/data/gtfs/fr 7 corse
```

- **The three routes named** are tram-trains, which the feed lists as trams: Sarreguemines - Saarbrücken, Mulhouse - Thann and Nantes - Châteaubriant.
- **`frenchFeed.mjs`** tells the buses from the trains. SNCF lists replacement buses as trips of the train's own line, and the script gives them routes of their own.
- **Transilien:** the feed covers one month, here 4 to 30 January 2027. `shortTrips.mjs` gives the trips short ids, which brings `stop_times.txt` down to 56 MB, as GitHub takes files up to 100 MB. On the weekend of 23 and 24 January works stop the trains of RER D and line R, so those were counted on 16 and 17 January. Line J, Pontoise - Gisors, was counted straight from the feed (14 trains a day, 9 on Saturdays, 8 on Sundays).
- **The tram-trains** T4, T11, T12, T13 and T14 are in no feed here. How often they run is from Wikipedia.
- **Counted for** Wednesday 20 January, 14 April and 16 June, Saturday 23 and Sunday 24 January 2027.
- **The summer of 2027** isn't published. July and the trains after 30 June have to be looked up again.
- **Trains without a stop give no way.** Where a TGV can take two ways, the times and EGTRE decide, and the AI note says so.
- **Three feeds were changed by hand before they were added:** Transdev's route type 100 to 2, the spaces that Renfe puts after its values taken out, and the dates in `calendar.txt` of the Corsican feed, 3 to 9 March 2026, set to 4 January to 21 March 2027, the winter timetable.
- **The Chemins de fer de Provence** have no feed. The trains over the border at Latour-de-Carol and Portbou were counted from Renfe's feed of the Cercanías (https://ssl.renfe.com/ftransit/Fichero_CER_FOMENTO/fomento_transit.zip), which isn't in it.
- **For later parts,** found but not in it: BreizhGo's TER.
- **Sites that refuse automated reading:** ter.sncf.com, sncf-connect.com, helloasso.com, cpzou.fr and rcf.fr. Don't work round it. Wikipedia's list of tourist railways (https://fr.wikipedia.org/wiki/Liste_des_chemins_de_fer_touristiques_de_France) is a good start for those.

## Closures of 2027

Read from the timetable data, where a line has buses or nothing on these days. No announcements were found unless the row says so:

| Line                                                                    | Without trains                                                                                 |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Vittel - Pont-Saint-Vincent                                             | since 18 December 2016. To reopen in 2028, first announced for 12 December 2027                |
| Béning - Forbach                                                        | 30 January to 4 February 2027, the TGVs alone                                                  |
| Mulhouse-Ville - Saint-Louis - Basel                                    | 6 to 7 February, 1 to 2 May 2027                                                               |
| Luxembourg - Thionville                                                 | 13 to 14 and 20 to 21 March, 24 to 25 April 2027, part of the trains                           |
| Longwy - Rodange                                                        | 27 to 29 March 2027. Luxembourg's plan of works has more, see `LUXEMBOURG.md`                  |
| Nogent-sur-Seine - Troyes                                               | 27 to 28 March, 15 to 16 May, 19 to 20 June and from 26 June 2027                              |
| Metz - Morhange - Réding                                                | 10 to 11, 17 to 18 and 24 to 25 April 2027                                                     |
| Strasbourg - Saverne                                                    | 24 to 25 April, 1 to 2 and 7 to 8 May 2027                                                     |
| Saint-Dizier - Chaumont                                                 | 24 to 25 April 2027                                                                            |
| Barr - Sélestat                                                         | 26 to 28 April 2027                                                                            |
| Haguenau - Wissembourg                                                  | 26 to 28 April 2027                                                                            |
| Metzeral - Colmar                                                       | 26 to 30 April 2027                                                                            |
| Strasbourg - Offenburg, Baden-Baden                                     | 11 to 14 May 2027, the TGVs and ICEs alone                                                     |
| Conflans-Jarny - Homécourt                                              | from 24 May to 30 June 2027 at the least, and as far as Hagondange on most days until 22 June  |
| Château-Thierry - Épernay                                               | 26 to 27 June 2027, and most trains on 28 and 29 June                                          |
| Aulnoye-Aymeries - Mons                                                 | 13 February to 12 March, and 6 to 7 February and 20 to 21 March 2027, all or nearly all trains |
| Crépy-en-Valois - Dammartin                                             | every weekend from 6 February to 14 March 2027, the trains to Laon                             |
| Abancourt - Serqueux, Abancourt - Amiens                                | 13 to 14 March, 28 March and 10 to 11 April 2027, in part                                      |
| Jeumont - Erquelinnes                                                   | weekends from 20 February to 6 June 2027, not all of them                                      |
| Compiègne - Saint-Quentin - Aulnoye-Aymeries - Jeumont, Tergnier - Laon | 27 to 28 March 2027                                                                            |
| Lille - Douai                                                           | 27 to 28 March, 3 to 4 April and 17 April 2027                                                 |
| Lille - Hazebrouck, Baisieux, Tourcoing, Béthune, Lens and Valenciennes | 28 March 2027, Béthune, Lens and Valenciennes on 17 April as well                              |
| Douai - Cambrai - Caudry, Cambrai - Valenciennes                        | 24 to 25 April 2027                                                                            |
| Creil - Chantilly, Beauvais, Compiègne and Clermont                     | 24 to 25 April and 1 to 2 May 2027                                                             |
| Amiens - Creil, Amiens - Compiègne                                      | 15 to 16 May 2027                                                                              |
| Troyes - Culmont-Chalindrey - Vesoul                                    | the expresses are missing from 26 June 2027                                                    |
| Nancy - Pont-Saint-Vincent                                              | from 28 June 2027, perhaps works for the reopening to Vittel                                   |
| Wissembourg - Schweighofen                                              | from 28 June 2027                                                                              |
| Clamecy - Corbigny                                                      | since November 2025, with buses. To be repaired from 2027                                      |
| Joué-les-Tours - Chinon                                                 | until 26 February 2027, with buses                                                             |
| Montargis - Nevers                                                      | 23 to 24 January, 20 to 21 March, 29 to 30 May and 19 to 20 June 2027                          |
| Dijon - Is-sur-Tille                                                    | 2 to 25 March 2027, most trains, with some buses                                               |
| Is-sur-Tille - Culmont-Chalindrey                                       | 6 to 7 and 13 to 14 March, and 23 May 2027                                                     |
| Vierzon - Châteauroux, Vierzon - Les Aubrais                            | 27 to 29 March 2027, nearly all trains                                                         |
| Tours - Vierzon, Blois - Tours, Châteaudun - Voves                      | 28 March, 7 to 8 and 16 May 2027, all or nearly all trains                                     |
| Saint-Pierre-des-Corps - Vendôme TGV                                    | 28 March, 8 and 16 May 2027, all or nearly all trains                                          |
| Nogent-le-Rotrou - Le Mans                                              | 3 and 24 April 2027                                                                            |
| Besançon-Viotte - Mouchard                                              | 15 and 22 May 2027                                                                             |
| Mâcon - Bourg-en-Bresse                                                 | in the school holidays and around holidays, the local trains                                   |
| Firminy - Le Puy-en-Velay, Firminy - Saint-Étienne                      | 8 February to 5 May and 7 to 9 May 2027, with buses                                            |
| Grenoble - Clelles-Mens - Veynes                                        | 1 to 24 June 2027, with buses                                                                  |
| Langogne - La Bastide - Saint-Laurent-les-Bains                         | 1 March to 24 April 2027, with buses                                                           |
| Aurillac - Saint-Denis-près-Martel - Brive                              | until 24 January 2027, with buses from 5 January                                               |
| Vichy, the lines to Clermont-Ferrand and Saint-Germain-des-Fossés       | 6 to 7 and 20 to 21 March 2027                                                                 |
| Lyon Perrache - Oullins - Givors                                        | Sundays from 14 February to 4 April 2027, and fewer trains from 9 February to 6 May            |
| Tassin - Lozanne                                                        | 13 to 27 February and 10 to 24 April 2027                                                      |
| Saint-Gervais-les-Bains - Le Fayet - Chamonix                           | 6 to 29 April 2027, with buses                                                                 |
| Saint-Pierre-d'Albigny - Modane                                         | 15 to 16 May 2027, with buses                                                                  |
| Lyon - Saint-Exupéry - Valence, the high-speed line                     | 15 to 16 May 2027                                                                              |
| Albertville - Bourg-Saint-Maurice                                       | 21 to 22 and 30 May 2027, with buses                                                           |
| Pont-Saint-Esprit - Avignon                                             | weekdays until 20 June 2027, with buses                                                        |
| Nîmes - Alès                                                            | 23 March to 24 April 2027                                                                      |
| Alès - La Bastide - Saint-Laurent-les-Bains                             | 1 March to 24 April 2027                                                                       |
| Le Monastier - Mende - La Bastide                                       | 1 March to 24 April 2027                                                                       |
| Latour-de-Carol - Villefranche, the Yellow Train                        | 1 to 25 March 2027                                                                             |
| Toulouse - Auch                                                         | 8 to 19 February 2027, half of the trains                                                      |
| Nice - Sospel - Breil-sur-Roya                                          | 23 to 24 January 2027                                                                          |
| Veynes-Dévoluy - Gap                                                    | 31 May to 24 June 2027, part of the trains                                                     |
| Nîmes-Courbessac - Remoulins - Villeneuve-lès-Avignon                   | works until August 2027                                                                        |
| La Garriga - Barcelona                                                  | the trains from Latour-de-Carol, until early 2027, with buses                                  |
| Saint-André-les-Alpes - Digne-les-Bains                                 | since February 2019, with buses. To reopen in spring 2027                                      |
| Limoges - Montmorillon                                                  | 3 August 2026 to 25 June 2027, with buses                                                      |
| Poitiers - Angoulême                                                    | 28 March, 7 to 8 and 15 to 16 May 2027                                                         |
| Angoulême - Bordeaux                                                    | 7 to 8 and 15 May 2027                                                                         |
| Cenon - Libourne                                                        | 7 to 8 and 29 May 2027                                                                         |
| Bordeaux - Langon, the local trains, and Agen - Toulouse, the expresses | 27 to 28 March, 5 to 8, 16 and 22 May 2027                                                     |
| Bordeaux - Le Verdon                                                    | 7 to 8 May 2027                                                                                |
| Biganos - Arcachon                                                      | 27 March 2027                                                                                  |
| Poitiers - Niort - Saintes                                              | 7 to 8, 15 to 16, 22 and 29 May, 5 June 2027                                                   |
| Limoges - Brive-la-Gaillarde, the local trains                          | 7 and 16 May 2027                                                                              |
| Limoges - La Souterraine                                                | 28 March, 7 and 16 May 2027, in part                                                           |
| Siorac-en-Périgord - Monsempron-Libos                                   | 23 to 25 March, 31 March to 1 April, 6 to 8 and 13 to 15 April 2027                            |
| Périgueux - Les Eyzies                                                  | weekdays from 22 March to 30 April 2027, and half of the trains Périgueux - Niversac           |
| Saumur - Thouars - Pouzauges                                            | 19 to 21 and 26 to 28 January 2027                                                             |
| Saint-Gilles-Croix-de-Vie and Pornic - Nantes                           | 27 February 2027                                                                               |
| Cherbourg - Bayeux                                                      | Saturdays 6, 13 and 20 March 2027                                                              |
| Fécamp - Bréauté - Beuzeville                                           | 27 to 28 March 2027                                                                            |
| Le Havre - Rouen                                                        | 27 to 29 March 2027                                                                            |
| Plouaret - Trégor - Lannion                                             | 27 to 28 March, 6 to 9 May 2027                                                                |
| Morlaix - Brest                                                         | 28 March, 6 to 9 May 2027                                                                      |
| Guingamp - Paimpol                                                      | 6 to 9 May 2027                                                                                |
| Guingamp - Carhaix                                                      | 19 to 30 April, 6 to 9 May 2027. Works for about a year from March or April 2027, with buses   |
| Dol-de-Bretagne - Rennes, the local trains                              | weekdays from 1 February to 5 March 2027, in part                                              |

### Île-de-France

Announced for the year by the operators, as the press lists them: [Le Bonbon](https://www.lebonbon.fr/paris/news/metro-ratp-chantiers-2027-8-lignes-touchees-janvier/) (28 November 2026) and [Sortiraparis](https://www.sortiraparis.com/en/news/in-paris/articles/222435-metro-rer-and-tram-summer-2027-works-in-paris-and-the-ile-de-france-region) (read on 1 January 2027). Where they don't say whether the whole day is meant, the row says so.

| Line                                                               | Without trains                                                                                        |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| RER A, Vincennes - Joinville                                       | 31 July to 22 August 2027                                                                             |
| RER B, Antony - Le Guichet                                         | since the fire at Massy-Palaiseau on 19 December 2026, with buses. No date for the reopening is known |
| RER B, Gare du Nord - La Plaine                                    | about 24 July to 15 August 2027                                                                       |
| RER B, Massy - Saint-Rémy                                          | 17 July to 15 August 2027                                                                             |
| RER B, Aulnay - Mitry                                              | 13 to 14 and 27 to 28 February, 6 to 7 March 2027                                                     |
| RER B, Aulnay - Charles de Gaulle                                  | 20 to 21 February, 13 to 14 March 2027                                                                |
| RER C, Austerlitz - Versailles, Saint-Quentin, Avenue Henri-Martin | 15 July to 21 August 2027                                                                             |
| RER C, Dourdan                                                     | 27 to 29 March, 6 to 9 and 15 to 16 May 2027                                                          |
| RER C, Étampes                                                     | 8 to 9 and 15 to 16 May 2027                                                                          |
| RER C, Choisy - Brétigny                                           | 27 to 29 March 2027                                                                                   |
| RER D, Stade de France - Creil                                     | 23 to 24 and 30 to 31 January, 15 to 17, 22 to 23 and 29 to 30 May 2027                               |
| RER E, Nogent - Tournan                                            | 31 July to 15 August 2027, and several weekends                                                       |
| RER E, Noisy-le-Sec - Nogent                                       | 15 February to 4 June 2027, time of day not given                                                     |
| H, Persan and Luzarches - Épinay                                   | 15 February to 22 May 2027, likely in the evenings                                                    |
| H, Valmondois - Pontoise                                           | 10 to 18 July 2027                                                                                    |
| K                                                                  | 24 July to 15 August 2027                                                                             |
| N, Clamart - Trappes                                               | 11 January to 20 March 2027, not said for which trains                                                |
| P, Meaux - La Ferté-Milon                                          | 26 July to 22 or 29 August 2027                                                                       |
| P, Provins and Coulommiers                                         | 31 July to 15 August 2027, unsure                                                                     |
| R, from Gare de Lyon                                               | 26 to 29 March, 30 April to 3 May, 7 to 10 May and 22 November to 11 December 2027                    |
| R, Melun - Montereau by Héricy                                     | 14 to 29 August 2027                                                                                  |
| U                                                                  | weekends from 13 February to 7 March 2027                                                             |
| Trains of Paris Austerlitz                                         | 20 to 21 March 2027, when they run to Paris-Bercy, by Villeneuve-Saint-Georges                        |

At Asnières-sur-Seine the trains of line J don't stop from 23 November 2026 to 6 March 2027.

## Grand Est

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 30, 31, 38 and 39) and the web were gone through. Of the 118 routes 109 are regular, 1 of them inactive, 7 are heritage and 2 are special. The part goes past its border to the first proper split: Longueville, Laon, Hirson and Lure.

### Where lines are split

- **Strasbourg-Montagne-Verte [junction]:** where the lines to Molsheim and Sélestat part. Krimmeri Meinau is the end of the line from Kehl.
- **Vendenheim:** for Haguenau, Mommenheim and the high-speed line.
- **Mulhouse:** Mulhouse-Ville, **Lutterbach** and **Mulhouse-Nord**. The TGVs between Strasbourg and Belfort go round by the yard at Mulhouse-Nord and come in from the east, so that they need not reverse. Mulhouse-Nord has no station: the split is there so that the path is found, as the shorter way between the two ends is by Dornach (decided on 1 January 2027).
- **Petit-Croix [junction]:** the eastern end of the high-speed line from Dijon.
- **High-speed line Paris - Strasbourg:** split at Champagne-Ardenne TGV, **Bouy [west junction]**, **Prény [junction]**, **Saint-Epvre [junction]**, **Lucy [junction]**, **Hérange [junction]** and Vendenheim, where trains leave it. Meuse TGV and Lorraine TGV are no splits.
- **Links from the high-speed line:** **Bouy [east junction]** for Châlons-en-Champagne and Charleville-Mézières, Pagny-sur-Moselle and Vandières for Metz and Nancy, Herny for Forbach, **Baudrecourt [junction]** for Metz - Strasbourg, **Sarraltroff [junction]** for Sarrebourg, and Réding.
- **Arnaville:** a triangle, with **[north junction]**, **[south junction]** and **[west junction]**, for Metz, Nancy and Conflans-Jarny.
- **Metz-Sablon [west junction]** and **[east junction]:** the ends of the line that passes Metz in the south.
- **Lérouville, Onville, Conflans-Jarny, Longuyon, Hagondange, Thionville, Frouard, Toul, Jarville-la-Malgrange, Blainville-Damelevières, Lunéville, Arches and Saint-Dié-des-Vosges:** at the stations.
- **Nancy** is no split. All trains run through on the line Frouard - Jarville-la-Malgrange.
- **Épinal-Saint-Laurent [junction]:** for the line to Lure, 3.6 km from Épinal.
- **Merrey [junction]**, **Torcenay [junction]** and **Chaumont [junction]:** outside the stations, where the lines part.
- **Reims [junction]**, **Bétheny [junction]** and **Trois-Puits [junction]** round Reims.
- **Charleville-Mézières [west junction]** and **[south junction]**, and **Mohon**, where the lines to Reims and Sedan part.
- **Not split:** where only the number of trains changes, as at Saverne, Bar-le-Duc, Troyes, Munster and Barr.

### Types decided

- **Heritage & tourist:** Sentheim - Cernay St André, Neuf-Brisach - Sans-Souci, Abreschviller - Grand Soldat, Le Varinot - Saint-Christophe - Voie Sacrée (La Suzanne), Amagne - Rilly-sur-Aisne, Montmirail - Artonges, and Fort d'Uxegney - Fort de Bois l'Abbé.
- **Special, for diversions:** Metz-Sablon [west junction] - Metz-Sablon [east junction], for one train on 31 days, whose way the timetable doesn't give (decided on 1 January 2027), and the curve Charleville-Mézières [west junction] - [south junction], for a ski train on 19 and 26 March 2027.
- **Inactive:** Vittel - Pont-Saint-Vincent. It is being rebuilt, and its track is under construction in OSM, so its line is drawn from there.
- **Regular, on few days:** Merrey [junction] - Vittel, with trains on Fridays, Sundays and holidays from 21 March to 25 June 2027, and Thionville - Apach at weekends.

### No routes for

- **Lines closed to passengers,** with notes: Thionville - Bouzonville (April 2016), Saint-Hilaire-au-Temple - Verdun (December 2013) and Givet - Dinant. The Good Friday trains from Germany to Bouzonville have a route of their own.
- **The Vallée de la Canner,** Vigy - Hombourg-Budange: the museum trains no longer run because of the state of the track, and only rail bikes go from Vigy to Bettelainville.
- **The Traconne,** Sézanne - Esternay, not used since 2008, and **the rail bikes** of the Grand Morin, Aube, Mortagne, Pays Secret and Vallée du Spin.
- **Amagne - Amagne-Lucquy** and **Artonges - Mézy:** no source has the museum trains there. Those at Montmirail may run on to Mézy one day.
- **Goods lines and curves that diverted trains may use,** on days that nobody gives for 2027: the western avoiding lines of Metz and Strasbourg, the curves at Uckange, Mohon and Mulhouse, the eastern link at Baudrecourt, and Poix-Terron - Lumes.
- **The curve at Culmont-Chalindrey** between Dijon and Torcenay. 17 trains between Nancy and Dijon leave out the stop there, mostly at weekends from 21 February to 6 June 2027. Their times are those of the trains that stop and reverse, so the way isn't known. The line to Dijon is made, and shows nothing more.
- **Narrow-gauge trains in sites:** the fort of Villey-le-Sec, part of the guided visit, and the Val de Passey, whose track is being taken up. Miniature railways in parks.
- **Other goods lines, yards and works sidings** have notes by place, and were not searched for by name.

### Open ends

None: those to the south were joined with Bourgogne-Franche-Comté. Fismes, Givet and Verdun are ends of lines.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **January 2027:** whether SNCF has announced the works of the spring.
- **July 2027:** the trains of the summer, from the next edition of the timetable.
- **Later in 2027:** the trial of light trains planned between Sarralbe and Kalhausen, on the line closed in December 2018.
- **At Wissembourg, Vendenheim, Vandières and Conflans-Jarny** two routes come in on one track, 0.2 to 1 km. The free tracks there are sidings without a platform, or the lines join before the station.
- **At Thionville** the main line Hagondange - Hettange-Grande runs through on one track, and the lines to Longuyon and Apach end on the platform tracks on either side of it, 19 m apart.

## Hauts-de-France

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 24, 26, 27, 30 and 31) and the web were gone through. Of the 112 routes 103 are regular, 1 of them inactive, 8 are heritage and 1 is special. Ashford International - Calais - Fréthun [junction] is in `GB.json`. The part goes past its border to the first proper split: Rouen, Gisors, Pontoise, the junctions north and east of Paris, Épernay and Ashford.

### Where lines are split

- **High-speed line Paris - Lille - Calais:** split at **Vémars [junction]**, **Croisilles [junction]** (for Arras), **Rœux [north junction]** (for Douai), the triangle of **Fretin**, **Mont-de-Terre [junction]**, **Cassel [junction]** and **Calais - Fréthun [junction]**. **Lille-Europe** is a split too, though the same kind of trains runs on both sides (the admin's wish, 1 January 2027). TGV Haute-Picardie is none.
- **Fretin [west junction]**, **[north junction]** and **[east junction]:** for Paris, Lille and Brussels.
- **Calais - Fréthun:** the line to the Channel Tunnel runs past the station on its own tracks. A link leads from [junction] to the platforms for Calais.
- **Lille:** Lille-Flandres is where the lines end. Round it **Fives [junction]**, **La Madeleine [junction]** and **Mont-de-Terre [junction]**, then **Hellemmes** and **Lille – Porte de Douai**, both stations.
- **Hazebrouck [junction]** and **Cassel:** for Calais, Dunkerque and the high-speed line.
- **Fouquereuil [junction]**, **Sallaumines [junction]**, and round Ostricourt **[west junction]** and **[north junction]:** the lines of the mining area.
- **Agny [junction]** and **Rœux [west junction]:** either side of Arras, for the links to the high-speed line.
- **Sin-le-Noble [junction]** and **Beuvrages [junction]:** outside Douai and Valenciennes. **Lourches** and **Somain** at the stations.
- **Amiens, Longueau, Lamotte-Brebière [junction] and Boves:** a triangle for Arras, Amiens and Paris, and Boves for Compiègne. The line to Tergnier leaves the one to Arras at Lamotte-Brebière [junction].
- **Jussy [west junction]**, **[north junction]** and **Mennessis:** a triangle for Amiens, Saint-Quentin and Tergnier. Saint-Quentin is no split.
- **Berlaimont, Leval and Aulnoye-Aymeries:** a triangle too. One train on weekdays takes the side that leaves out Aulnoye-Aymeries.
- **Beauvais [junction]:** where the lines to Creil and Persan - Beaumont part.
- **Creil, Compiègne, Tergnier, Laon, Abancourt, Étaples - Le Touquet, Saint-Pol-sur-Ternoise, Béthune, Lens, Cambrai, Busigny and Hautmont:** at the stations.
- **Not split:** where only the number of trains changes, as at Crépy-en-Valois, Château-Thierry, Méru, Montdidier, Armentières and Boulogne-Ville.

### Types decided

- **Heritage & tourist:** the three lines of the Baie de Somme (Le Crotoy, Saint-Valery-sur-Somme Ville, Cayeux-sur-Mer), Froissy - Dompierre, Rotangy - Crèvecœur-le-Grand, Lumbres - Arques, Saint-Amand-les-Eaux [depot] - Saint-Amand-les-Eaux, and Saint-Quentin Saint-Lazare - Mézières-sur-Oise. Froissy - Dompierre goes up a zigzag, so it backtracks on purpose.
- **Special, for diversions:** Lille – Porte de Douai - Hellemmes.
- **Inactive:** Laon - Hirson, with buses since 10 December 2023. The region means to reopen it in 2027.
- **Regular, with few trains:** Lille – Porte de Douai - Fives [junction] has only the GoVolta train between Amsterdam and Paris. Fives [junction] - La Madeleine [junction] has the TGVs to Tourcoing beside it, and Longueau - Lamotte-Brebière [junction] two regional trains a day at weekends.

### No routes for

- **Lines closed to passengers,** with notes: La Ferté-Milon - Fismes (April 2016) and Gisors - Serqueux (22 July 2024, with diverted trains on days that nobody gives). Abbeville - Eu (May 2018), Ascq - Orchies (June 2015) and Saint-André - Comines (December 2019) are not in the map's track.
- **Curves of the summer trains to the coast:** at Les Fontinettes, Lille-Délivrance and Lesquin - Ronchin. In the summer of 2026 trains ran from Jeumont and Hirson to Dunkerque and from Laon to Calais (https://voyagerentrain.fr/train-ete-2026/), but no source gives their way.
- **Curves and avoiding lines that diverted trains may use,** on days that nobody gives: Avion, Sallaumines, Douai, Cambrai, Busigny, and Ormoy-Villers - Longueil-Sainte-Marie.
- **The curve at Avion** may have the GoVolta train too, see "To look at again".
- **Museum railways beyond their trains:** Mézières-sur-Oise - Origny-Sainte-Benoite (last in 2020), the track beyond Rotangy, Saint-Valery-sur-Somme Ville - Port, and Mézy - Artonges.
- **Trains in parks and museums:** the Train des Sables at Ermenonville, and the museum tracks at Oignies.
- **Goods lines, yards, ports and works** have notes by place, and were not searched for by name.

### Open ends

| End                   | Point            | The line that ends there         | For           |
| --------------------- | ---------------- | -------------------------------- | ------------- |
| Ashford International | 0.87517,51.14333 | from Calais - Fréthun [junction] | Great Britain |

Gisors, Le Tréport, La Ferté-Milon and the museum lines are ends of lines.

### To look at again

- **Fives [junction] - Mont-de-Terre [junction]:** whether the TGVs to Tourcoing that pass Lille without a stop go this way. It is the shortest without a reversal. No source says, and the admin does not know either (1 January 2027).
- **The GoVolta train:** its way between Lille – Porte de Douai and Arras, by Lens or by the curve at Avion, which the admin does not know either, and whether it runs daily. The timetable has it daily from 25 January 2027, the press four days a week until April.
- **28 March 2027:** Aulnay-sous-Bois - Laon, which the line to the airport (CDG Express) may split near Mitry when it opens.
- **April 2027:** the calendars of the museum railways.
- **Spring and summer 2027:** the reopening of Laon - Hirson, and the summer trains to the coast.
- **At Lille-Flandres, Lille – Porte de Douai and Hautmont** two routes come in on one track, 0.4 to 1.4 km.

## Île-de-France

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 23 to 27) and the web were gone through. Of the 146 routes 143 are regular, 2 are heritage and 1 is special. The métro and the trams have no routes. The part goes past its border to the first proper split: Oissel, Serquigny, Surdon, Chartres, Courtalain, Voves, Les Aubrais, Nevers, Laroche - Migennes and Pasilly.

### The rules for Paris

- **RER and suburban trains** are ordinary trains here, like an S-Bahn, and share routes with others where they share the way.
- **Lines side by side** on tracks of their own into a terminus split where they part, at a station or a [junction]. Fast and slow tracks of one line are one route.
- **Stations on two levels** have all their ends at the point where the tracks cross: Porte Maillot, La Défense, Saint-Michel Notre-Dame, Val de Fontenay, Épinay - Villetaneuse, Pierrefitte - Stains, Épinay-sur-Seine and Le Bourget.
- **Gare du Nord** has its surface platforms and the tunnel of RER B and D, whose ends lie apart. Magenta belongs to RER E and has no split.
- **Tram-trains** have routes only where they have left the tram tracks: T4 to Aulnay-sous-Bois, T11, T12 from Massy-Palaiseau to Petit Vaux, T13 and T14. **T2 and the other trams** on former railways have none.

### Where lines are split

- **High-speed lines round Paris:** **Gonesse [junction]**, **Vémars [junction]**, the triangle of **Messy** ([west], [south] and [east junction]), that of **Coubert** ([west], [north] and [south junction]), **Valenton [junction]**, **Créteil [junction]**, **Pasilly [junction]** and **Courtalain [junction]**.
- **Courtalain [junction] - Massy-TGV and Voves - Brétigny-sur-Orge** run 19 m apart for 17 km and keep a route each, as a high-speed line here is a railway of its own (decided on 1 January 2027).
- **Gonesse [junction]:** where the tracks to Creil and Vémars lie 1 m apart. Gonesse [junction] - Creil, of Hauts-de-France, was moved there too (1 January 2027).
- **Gare de Lyon and Paris-Bercy:** their ways meet at **Charenton [junction]** and run together to **Créteil [junction]**.
- **Champagne-sur-Seine:** on the line from Melun to Montereau by Héricy, only so that its path is found. In one piece it would take the shorter way by Moret (decided on 1 January 2027, as at Mulhouse-Nord).
- **Gare Saint-Lazare:** Asnières-sur-Seine, Bécon-les-Bruyères, La Garenne-Colombes, Argenteuil, Houilles Carrières-sur-Seine, Saint-Cloud and Conflans-Sainte-Honorine, and **Maisons-Laffitte [junction]**, **Nanterre [junction]** and **Neuville [junction]**.
- **West:** Conflans-Fin-d'Oise, Éragny - Neuville, Pontoise, Mantes-la-Jolie, Épône - Mézières, **Plaisir - Grignon [junction]**, Saint-Cyr and **Saint-Cyr [junction]** for T13, Versailles-Chantiers, Viroflay Rive Gauche, Chaville Rive Droite and Saint-Nom-la-Bretèche.
- **North:** Saint-Denis, Pierrefitte - Stains, Épinay - Villetaneuse, Épinay-sur-Seine, Ermont - Eaubonne, Valmondois, Montsoult - Maffliers and Persan - Beaumont.
- **East:** Rosa Parks, Noisy-le-Sec, Bondy, Vaires - Torcy, Esbly, Fontenay-sous-Bois, Val de Fontenay and Gretz-Armainvilliers.
- **South:** Massy-Palaiseau, Massy-TGV, Bourg-la-Reine, **Les Baconnets [junction]**, Les Saules, Choisy-le-Roi, Juvisy, **Épinay-sur-Orge [junction]**, Petit Vaux, Brétigny-sur-Orge, **Viry-Châtillon [junction]**, Corbeil-Essonnes, Villeneuve-Saint-Georges, Melun, Moret - Veneux-les-Sablons and Montereau.
- **Two routes between Viry-Châtillon [junction] and Corbeil-Essonnes:** one by Ris-Orangis, one by Évry - Courcouronnes.
- **Not split:** where only the number of trains changes, as at Tournan, Meaux, Étampes, Rambouillet and Montargis.

### Types decided

- **Heritage & tourist:** Les Vallons - Les Tilliers (Chemin de fer des Chanteraines, a park railway kept as a route, decided on 1 January 2027) and Le Port au sable - La Plaine des Soixante (Tacot des Lacs).
- **Special, for diversions:** Neuville [junction] - Éragny - Neuville, on the nights of 18 to 21 and 25 to 28 January 2027.
- **Regular, but without trains now:** the two routes of RER B round Massy-Palaiseau, see the closures above.

### No routes for

- **The Grande Ceinture** and its curves, freight lines: Achères - Argenteuil - Épinay, Bobigny - Noisy-le-Sec, Sucy - Bondy and Juvisy - Les Saules. High-speed trains were diverted by Juvisy - Les Saules in May and June 2025, and the European Sleeper by Pierrefitte and Bobigny in July and August 2026.
- **Lieusaint - Crisenoy,** the former start of the high-speed line to Lyon, which no train is known to use.
- **Montereau - Flamboin,** closed to passengers in 1939. AJECTA announces a steam train from Longueville to Montereau for 24 April 2027, the first in years, so it stays a note. Its excursions beyond Provins ended when that line was closed in October 2023.
- **Curves that diverted trains may use,** on days that nobody gives: Achères (Ambassadeurs, RER A at weekends in November 2025), Nanterre (Bezons and La Folie), Évangile and Liesse.
- **Second tracks and curves beside a route:** the three pairs of tracks from Gare de Lyon to Villeneuve-Saint-Georges, the flyovers at Juvisy and Vigneux-sur-Seine, the curves at Poissy, Épône and Mantes-la-Jolie, and the yard of Matelots at Versailles. Some trains use them, and EGTRE asks for reports.
- **Trains in parks and museums:** Disneyland, the Jardin d'Acclimatation, Port-aux-Cerises, the Lumigny Safari Réserve, and the museum at Butry-sur-Oise, which has moved to Crèvecœur-le-Grand.
- **Rail bikes:** the Juine and the Grand Morin.
- **Other freight lines, yards, depots and works** have notes by place, and were not searched for by name.

### Open ends

Malesherbes, Provins, Coulommiers, Crécy-la-Chapelle, Luzarches and the other ends of the suburban lines are ends of lines.

### To look at again

- **Every month until it reopens:** RER B between Antony and Le Guichet.
- **28 February 2027:** RER E to Mantes-la-Jolie. The new link between Nanterre La Folie and the line to Houilles needs a route.
- **28 March 2027:** the CDG Express from Gare de l'Est to the airport, with a new line from Mitry. It may split Aulnay-sous-Bois - Laon.
- **April 2027:** the calendars of the two heritage railways, and whether AJECTA plans its steam train again for 2028.
- **End of 2028:** T13 to Achères-Ville.
- **Long-distance trains between Créteil and Villeneuve-Saint-Georges** pass the yard on its other side, up to 0.6 km from the route, which goes by Créteil Pompadour.
- **At Saint-Nom-la-Bretèche** the end of the line from Saint-Cloud is 0.5 m off the ends of T13, whose track bends there.
- **At Mantes-la-Jolie** the routes to Conflans-Fin-d'Oise and Épône - Mézières cross east of the station. They stay so, as each starts where the line from the west that it continues ends.

## Bourgogne-Franche-Comté and Centre-Val de Loire

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 27, 31 and 32) and the web were gone through. Of the 126 routes 113 are regular, 11 are heritage and 2 are special. 2 of them are inactive. The part goes past its border to the first proper split: Montluçon-Ville, Moulins-sur-Allier, Lozanne, Saint-Germain-au-Mont-d'Or, Montanay, Bourg-en-Bresse, Saint-Claude, Saint-Sulpice-Laurière, Poitiers, Saumur, Le Mans and Connerré.

### Where lines are split

- **High-speed lines:** **Pasilly [junction]**, **Aisy-sur-Armançon [junction]** (the link to Dijon), **Vinzelles [junction]**, **Grièges [junction]** (the link to Bourg-en-Bresse), **Villers-les-Pots [junction]**, **Besançon Franche-Comté TGV**, **Belfort-Montbéliard TGV**, **Petit-Croix [junction]**, **Courtalain [junction]**, **Connerré** ([west] and [east junction]), **Montlouis-sur-Loire** ([west] and [north junction]), **Sorigny [junction]**, **Monts [junction]**, and **La Celle-Saint-Avant** ([south] and [north junction]).
- **Mâcon:** the line to Lyon has **Varennes-lès-Mâcon [junction]** and **Crêches-sur-Saône [junction]**, where the links from the high-speed line join it. The local trains to Bourg-en-Bresse have a track of their own from Mâcon-Ville to Pont-de-Veyle.
- **Dijon:** **Perrigny-lès-Dijon [junction]** and **Longvic [junction]**, with the curve for trains that leave out Dijon-Ville. The line to Saint-Amour leaves Dijon-Ville on its own track.
- **Chagny:** **Corpeau [junction]** and **Remigny [junction]**, for the trains between Dijon and Montchanin that leave out Chagny.
- **Laroche - Migennes:** trains between Auxerre and Dijon reverse there.
- **East:** Dole, Franois, Besançon-Viotte, **Besançon [junction]** (the line to Morteau), Arc-et-Senans, Mouchard, Andelot, Frasne, **Saint-Amour [junction]**, Belfort and **Danjoutin [junction]**.
- **Nevers:** **Saincaize** ([west] and [north junction]) and Saincaize itself. **Montchanin** and **Paray-le-Monial** split the lines south of it.
- **Vierzon and Bourges:** Vierzon, Vierzon-Forges, and the triangle of **Marmagne** ([west], [east] and [south junction]). Bourges has no split, as no line branches off there.
- **Orléans:** Les Aubrais, **Orléans** ([west] and [east junction]) for the trains that leave out the terminus. Salbris and Giévres are the ends of the metre-gauge Blanc-Argent.
- **Tours:** **Tours** ([west] and [south junction]) for the trains that leave out the terminus, Saint-Pierre-des-Corps, **La Riche [junction]**, La Membrolle-sur-Choisille, Joué-les-Tours and **Joué-les-Tours [junction]**.
- **Chartres [junction]** for Courtalain, and Voves.
- **Museum railways** split at Dracy-sur-Ouanne, where the trains turn now, and at Écueillé.

- **Courtalain [junction] and Pasilly [junction]** lie on the switches. Courtalain [junction] - Massy-TGV and Coubert [south junction] - Pasilly [junction], of Île-de-France, were moved there too (1 January 2027).

### Types decided

- **Heritage & tourist:** Coni'fer, the Train de Puisaye (two routes, one inactive), the Vallée de l'Ouche, the Parc des Combes at Le Creusot, the P'tit Train de l'Yonne, Trôo - Thoré-la-Rochette, the Train du Bas-Berry (two routes), Pithiviers and the lake of Rillé.
- **Special, for diversions:** Saincaize [west junction] - Saincaize on 23 and 24 January 2027, and Mâcon-Loché-TGV - Crêches-sur-Saône [junction] on 20 days in April 2027.
- **Inactive:** Clamecy - Corbigny, closed in November 2025, and Villiers - Saint-Benoît - Dracy-sur-Ouanne, without trains until its track is repaired.

### No routes for

- **Lines without passenger trains:** Étang - Autun (since March 2020), Saint-Claude - Oyonnax (since December 2017), Avallon - Autun (since December 2011) and Orléans - Châteauneuf-sur-Loire, whose return has been planned for years.
- **Goods lines:** Cercy-la-Tour - Corbigny, Nevers - Prémery, Nuits-sous-Ravières - Châtillon-sur-Seine - Brion, Villers-les-Pots - Gray, Saint-Jean-de-Losne - Chaugey, Chalon - Gergy, Tavaux - Dole, Les Aubrais - Pithiviers, Orléans - Voves, Montargis - Auxy, Blois - Villefrancœur, Argy - Châteauroux, Port-de-Piles - Descartes, Toury - Janville and Courtalain - Droué.
- **Curves and links without booked trains:** Saint-Florentin (to the high-speed line), the east curve at Besançon Franche-Comté TGV, Belfort (Montbéliard - Mulhouse), Laroche - Migennes (Auxerre - Dijon), Chagny and Longvic.
- **Rail bikes:** Puisaye (Charny, closed since October 2023), Sancerrois, Valençay - Luçay-le-Mâle, Gallardon, Veuxhaulles and Château-Chinon.
- **The circle of the Train des Combes** at Le Creusot, and the loops at Bellébat and Rillé, which have a note.
- **Steam excursions** of the 141 R 840 run only over lines with regular trains.
- **Yards, works and other goods tracks** have notes by place, and were not searched for by name.

### Open ends

Avallon, Chinon, Loches, Valençay and the museum lines are ends of lines.

### To look at again

- **Vinzelles [junction] - Varennes-lès-Mâcon [junction]:** whether any booked train takes this link. The times of one or two trains a day speak for it, two undated or older sources against it, and the admin does not know either (1 January 2027).
- **The train to Lyon Perrache in April 2027:** its way is taken from its times.
- **March 2027:** whether the trains to Chinon are back.
- **Spring 2027:** the calendars of the museum railways, most of which are out for 2026 alone, and the works between Clamecy and Corbigny.
- **At Dijon-Ville and Montchanin** two routes come in on one track, 0.5 and 0.1 km.
- **OSM writes** Giévres and Joué-les-Tours, SNCF Gièvres and Joué-lès-Tours. The routes follow OSM.

## Auvergne-Rhône-Alpes

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 28, 32 and 33) and the web were gone through. Of the 123 routes 108 are regular, 11 are heritage and 4 are special. None is inactive. The part goes past its border to the first proper split: Saint-Denis-près-Martel, Figeac, Le Monastier, Pont-Saint-Esprit, Sorgues - Châteauneuf-du-Pape, Les Angles and Aspres-sur-Buëch [junction].

### Where lines are split

- **Lyon:** Lyon Part-Dieu and Lyon Perrache, and round them **Lyon Saint-Clair [junction]** (the lines to Ambérieu, Sathonay and Vaise), **Lyon-Guillotière** ([north] and [south junction], the corners of the triangle with Lyon Part-Dieu and Lyon Perrache), **Saint-Fons [junction]** (where the lines to Marseille and Grenoble part; split from Lyon-Guillotière on 2 January 2027, as the admin asked), **Chasse-sur-Rhône [junction]**, Collonges Fontaines, Givors Canal, Sathonay-Rillieux, Tassin, Écully la Demi-Lune, L'Arbresle and Lozanne. Lyon Part-Dieu splits the line through it as the main station of a large node.
- **High-speed lines:** **Montanay [junction]**, **Grenay** ([north], [south] and [west junction], the links to Lyon and to Saint-Quentin-Fallavier), **Valence TGV** ([north], [west] and [east junction]) and **Les Angles [north junction]**, whose point was moved 230 m north with the south, onto the switch that all three lines share, and Les Angles [north junction] - Valence TGV was approved again.
- **Valence TGV** lies on two levels. Trains between Valence-Ville and Grenoble, and those that leave the high-speed line for Grenoble, have a route each from it to **[east junction]**.
- **Ambérieu-en-Bugey** ([north] and [east junction]): the curve between them takes the TGVs from Mâcon to Chambéry and Annecy, 7 to 8 a day each way.
- **Culoz** ([north] and [south junction]), a triangle as well. All its lines start from one point in the station, the one to Bellegarde by the inner curve (the admin's wish, 2 January 2027).
- **Montmélian** ([west], [south] and [east junction]) and **Saint-Pierre-d'Albigny [junction]**.
- **Geneva and the Haute-Savoie:** **Bellegarde [junction]**, **Longeray [junction]**, **Annemasse [junction]**, La Roche-sur-Foron, and Annecy, where trains reverse.
- **Saint-Germain-des-Fossés** ([south] and [east junction]), for the trains between Clermont-Ferrand and Lyon that leave out the station.
- **Massif Central:** Riom, Clermont-Ferrand, Arvant, Neussargues, **Lacapelle-Viescamp [junction]**, Saint-Georges d'Aurac, Le Puy-en-Velay, and **Bouthéon [junction]** north of Saint-Étienne.
- **South of Grenoble:** **Échirolles [junction]**, Aspres-sur-Buëch and **Aspres-sur-Buëch [junction]**, where the line from Marseille joins. Its point was moved 70 m with the south, onto the switch that all three lines share, and Aspres-sur-Buëch - Aspres-sur-Buëch [junction] was approved again. Nothing branches off at Veynes-Dévoluy, so the route from the junction runs on to Briançon (the admin's answer, 2 January 2027) and counts with the south.
- **Right bank of the Rhône:** **La Voulte-sur-Rhône [junction]**.
- **The Tramway du Mont-Blanc** splits at Bellevue, where its trains turn in winter.

### Types decided

- **Heritage & tourist:** the Velay-Express, the Gentiane Express, the Petit Train de La Mure, the Panoramique des Dômes, the Tramway du Mont-Blanc (two routes), the Montenvers, the Chemin de fer du Haut-Rhône, the Train de l'Ardèche, Ambert - Estivareilles and the railway at Anse.
- **Ambert - Estivareilles** is one route, though two railways share it: Agrivap from Ambert and the Haut-Forez from Estivareilles. They meet at La Chaise-Dieu.
- **Anse** is a miniature railway of 38 cm gauge, but has two stations and 2.1 km of line.
- **Special, for diversions:** the right bank of the Rhône, in three routes, on 27 to 29 March and 7 and 9 May 2027.
- **Special, once a year:** the second way from Valence TGV to [east junction], off the high-speed line.

### No routes for

- **Lines without passenger trains:** Boën - Thiers (since June 2016), Volvic - Laqueuille - Le Mont-Dore (since 2015), Gannat - Saint-Germain-des-Fossés (diversions in 2025 and 2026, none in the timetable of 2027), Vichy - Puy-Guillaume, Albertville - Ugine, Évian-les-Bains - Saint-Gingolph and Brignais - Givors.
- **Goods lines:** Ambérieu - Bugey, Saint-Pourçain-sur-Sioule, Pont-de-Dore - Courpière.
- **Curves and links without booked trains:** Saint-Fons, Givors, Chasse-sur-Rhône, Saint-Rambert-d'Albon - Peyraud, Livron, La Voulte-sur-Rhône and Eurre.
- **The Rhônexpress** to the airport, a light rail line, and the trams, metros and funiculars.
- **The Chemin de fer de la Brévenne** (Sainte-Foy-l'Argentière), of whose trains nothing was found, and the lower part of the line to La Mure, without trains since 2010.
- **Rail bikes:** Sioule, Cézallier, Mauriac, Salers, Pradelles, Les Fades, Velay and Ambert.
- **The Petit Train de la Tête d'Or** in Lyon, a circle of 0.7 km, and the circuit at La Rosière.
- **Steam excursions** of the Train à vapeur d'Auvergne run over lines with regular trains.
- **Yards, works and other goods tracks** have notes by place, and were not searched for by name.

### Open ends

None: the line west of Montluçon-Ville is now one route to Saint-Sulpice-Laurière, counted in Nouvelle-Aquitaine. Évian-les-Bains, Bourg-Saint-Maurice, Oyonnax, Thiers, Boën, Volvic, Sain-Bel, Brignais, Lyon-Saint-Paul and the tourist lines are ends of lines.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Spring 2027:** the calendars of the tourist railways. Most of those of 2027 are not out, or can't be read by a script.
- **July 2027:** the next edition of the timetable, for more diversions on the right bank of the Rhône and over Gannat - Saint-Germain-des-Fossés.
- **Passenger trains Le Teil - Nîmes and Avignon** were announced for the second half of 2026, but are not in the timetable. The region's project to reopen the line between Le Teil and Romans comes after them.
- **Grenoble - Gap** is to be renovated in 2028 and 2029.
- **A TGV Nantes - Saint-Gervais** runs on 20 and 27 February and 6 March 2027 between Lyon Part-Dieu and Cluses without a stop, so its way isn't known.
- **Junctions whose ends don't share one point,** as no switch serves all their routes: Lyon Saint-Clair [junction] (12 m) and Annemasse [junction] (5 m).
- **In the earlier parts** two routes share track from their junction on, as four meet there over two switches: Messy [east junction] (1.2 km), Prény (0.7 km), Longvic and La Madeleine (30 to 40 m).
- **At Givors Canal** the lines from Saint-Étienne and La Voulte-sur-Rhône cross three times, once of it on a bridge. Another track for the first would part it from the line to Chasse-sur-Rhône.
- **At La Roche-sur-Foron and Culoz** two routes come in on one track, 0.2 and 0.1 km.

## Provence-Alpes-Côte d'Azur, Occitanie, Corse

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 25, 28, 29, 32 and 33) and the web were gone through. Of the 98 routes 91 are regular, one of them inactive, 6 are heritage and 1 is special. Portbou - Cerbère is in `ES.json`. The part goes past its border to the first proper split: Brive-la-Gaillarde, Agen, Pau, Figueres Vilafant, Portbou and Puigcerdà.

### Where lines are split

- **Avignon:** Avignon-Centre, Avignon TGV, Sorgues - Châteauneuf-du-Pape, **Villeneuve-lès-Avignon [junction]** and **Les Angles** ([north], [west] and [east junction], the triangle of the high-speed lines).
- **Tarascon** ([north] and [south junction]): the trains between Avignon and Arles don't call there and have a route of their own. The station lies between the two lines, so the routes from it end on the platforms of their own line.
- **Nîmes:** Saint-Césaire, Nîmes Centre (the line to Alès, which parts 2 km further on; the admin, 2 January 2027), **Nîmes-Courbessac [junction]** (the line by Remoulins), Nîmes Pont du Gard and **Manduel** ([west] and [north junction], the curve from the high-speed line to Nîmes Centre).
- **Montpellier:** **Villeneuve-lès-Maguelone [junction]**, where the high-speed line begins.
- **Marseille:** L'Estaque, **Marseille-Saint-Louis [junction]**, **Marseille-Saint-Barthélemy [junction]**, Marseille-Blancarde and Marseille Saint-Charles. The curve past Saint-Charles to Blancarde has a route for the TGVs to Toulon that don't call there, 2 to 5 a day each way, and the night train to Nice.
- **Miramas** and **Port-de-Bouc:** two lines lead from Miramas to L'Estaque, and the one by the coast is the longer. It is split at Port-de-Bouc, or the approval would find the other. L'Estaque - Marseille Saint-Charles by the harbour is split at Arenc-Euroméditerranée for the same reason.
- **North of Aix-en-Provence:** **Meyrargues [junction]**, for Pertuis.
- **Côte d'Azur:** La Pauline, **Cannes-la-Bocca [junction]**, Nice-Ville and Breil-sur-Roya. Monaco is no split.
- **Toulouse:** Toulouse-Matabiau, **Toulouse-Empalot [junction]**, Portet Saint-Simon and Saint-Sulpice.
- **Perpignan:** **Perpignan [junction]**, where the lines to Spain and Villefranche part, and Rivesaltes, where the Train Rouge starts.
- **Massif Central:** Béziers, Le Monastier, La Bastide, Sainte-Cécile-d'Andorge (the Train de l'Andorge), Tessonières, Rodez, Capdenac, Figeac, Saint-Denis-près-Martel, and Castres, where trains reverse.
- **Latour-de-Carol** has three gauges, and an end for each.
- **Corsica** splits at Ponte Leccia.

### Types decided

- **Heritage & tourist:** the Train à Vapeur des Cévennes, the Train Rouge, the railway of the Tarn, the Train de l'Andorge en Cévennes, the Larzac-Express and the Truffadou at Martel.
- **Regular, though tourists fill them:** the Yellow Train, the Train des Pignes and Corsica's railways, which run all year to places people live in.
- **The Tarn railway and the Train de l'Andorge** are of 50 and 40 cm gauge, but run from one place to another.
- **Special:** the line by Remoulins. The train of Saturdays and Sundays between Pont-Saint-Esprit and Nîmes ran this way in September 2022, and EGTRE says that it can't be relied on to. Nothing newer was found on 2 January 2027.
- **Inactive:** Digne-les-Bains - Saint-André-les-Alpes.

### No routes for

- **Lines without passenger trains:** Rodez - Sévérac, Alès - Bessèges, Limoux - Quillan, Cavaillon - Pertuis, Rognac - Aix-en-Provence, Arles - Fontvieille and Narbonne - Bize.
- **The Train touristique du Centre-Var** at Brignoles.
- **Goods lines and yards** of Fos, Lavéra and La Mède, Miramas, Gardanne, Manduel and elsewhere, by place.
- **Curves without booked trains,** the one at Narbonne among them: the summer train Barcelona - Toulouse that was to use it is postponed without a date.
- **Rail bikes:** Sainte-Baume, Saint-Thibéry, Larzac, Axat - Saint-Martin-Lys and Nogaro.
- **Short rides:** Méjanes, Monclar-de-Quercy, the caves of Lacave, the mines of Gréasque and Escaro, and the railway of the Plateau de Bure, which is not public.

### Open ends

| End               | Point            | The line that ends there       | For   |
| ----------------- | ---------------- | ------------------------------ | ----- |
| Figueres Vilafant | 2.94271,42.26471 | from Perpignan [junction]      | Spain |
| Portbou           | 3.15815,42.42483 | from Cerbère                   | Spain |
| Puigcerdà         | 1.92459,42.42940 | from Latour-de-Carol - Enveitg | Spain |

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **August 2027:** the station of Le Teil is to open for passenger trains, and the trains of the right bank of the Rhône to go on to it from Pont-Saint-Esprit. La Voulte-sur-Rhône [junction] - Pont-Saint-Esprit, special for now, then changes in part.
- **Chemins de fer de Provence:** how many trains run near Nice, as the operator's site can't be read.
- **Martel:** the last 0.6 km to Saint-Denis-près-Martel is `disused` in OSM (https://www.openstreetmap.org/way/1178165461). If trains use it, it is to be corrected there.
- **Avignon-Centre - Miramas** is 1.2 km longer than the shortest way, and the approval finds it as it is.
- **Two routes share the way into a station,** as the platform tracks begin after it: Rodez (0.25 km), Avignon-Centre (0.2 km) and Breil-sur-Roya (0.1 km).
- **At Tarascon and La Bastide** the ends are up to 1.5 m from straight across, as the tracks aren't parallel.
- **Les Angles [west junction]:** no switch serves all three routes. The high-speed line from Nîmes goes on to the north at one point, and the curve to Avignon TGV begins 5 m beside it.

## Nouvelle-Aquitaine

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 27, 28 and 29) and the web were gone through. Of the 88 routes 80 are regular and 8 are heritage. None is special or inactive. Irun - Hendaye and Irun Ficoba - Hendaia are in `ES.json`. The part goes past its border to the first proper split: Saumur, La Roche-sur-Yon, Irun and Irun Ficoba.

### Where lines are split

- **High-speed line Tours - Bordeaux:** **Jaunay-Clan [junction]**, **Fontaine-le-Comte [north junction]** and **[south junction]**, **Villognon [north junction]**, **La Couronne [junction]** and **La Gorp [junction]**, 0.7 km west of La Gorp, where it joins the line to Libourne. La Gorp is a local stop that the high-speed trains run past, so it is no split (the admin, 2 January 2027).
- **Its links:** **Poitiers [junction]** in the north of Poitiers, **Fontaine-le-Comte [west junction]** for Niort and **[east junction]** for Poitiers, **Villognon [south junction]** for Angoulême from the north, and **La Couronne Charente** for Angoulême from the south.
- **Poitiers, Angoulême and Bayonne** are no splits. The lines part outside them: **Saint-Benoît [junction]** (Niort, Angoulême, Limoges), **Angoulême [junction]** (Cognac) and **Bayonne [junction]** (Hendaye, Saint-Jean-Pied-de-Port, Puyoô).
- **Bordeaux:** Bordeaux-Saint-Jean, Cenon, **La Grave-d'Ambarès** ([south] and [east junction], with a curve between them that the 5:55 from Cenon to Bergerac probably takes; the admin doesn't know either), Talence-Médoquine, Pessac, **Mérignac Arlac [junction]** and **Lamothe [junction]**, for Arcachon.
- **La Rochelle:** the lines to Niort and Saintes part 1.5 km south of it, and each runs into the station on its own track (the admin's wish, 2 January 2027).
- **Limoges:** Limoges-Bénédictins and **Le Palais-sur-Vienne [junction]** (Meymac).
- **Tulle:** trains between Brive-la-Gaillarde and Ussel reverse there.
- **At the stations:** Niort, Saintes, Beillant, Saujon, Coutras, Libourne, Périgueux, Niversac, Le Buisson, Siorac-en-Périgord, Nexon, Brive-la-Gaillarde, Meymac, Saint-Sulpice-Laurière, Morcenx, Dax, Puyoô, Pau, Agen and Thouars.
- **Not split:** where only the number of trains changes, as at Châteauneuf-sur-Charente, Bergerac, Langon, Lesparre, Cambo-les-Bains and Montmorillon.

### Types decided

- **Heritage & tourist:** the Train des Mouettes (La Tremblade - Saujon), the P'tit Train de Saint-Trojan, Soulac Les Arros - Pointe de Grave, Marcenais - Guîtres, the Train de la Rhune, Marquèze - Sabres, Roumazières-Loubert - Confolens and the Petit train d'Artouste.
- **Regular, in summer alone:** Pointe de Grave - Le Verdon, as SNCF's trains run on to the ferry. The tourist train from Soulac has a track of its own beside it.
- **Irun - Hendaye** counts as daily from 22 January 2027, when Renfe's trains are to start. The Euskotren line from Irun Ficoba to Hendaia has a route of its own.

### No routes for

- **The Tramway du Cap-Ferret,** nearly 2 km of 60 cm gauge, which carries tourists from about April to September. OSM has it as a tram, so it is not on our map.
- **Lines without passenger trains:** Thouars - Parthenay - Niort (since 1980), Saint-Yrieix la Perche - Objat (since February 2018), Saillat-sur-Vienne - Angoulême (since March 2018), Ussel - Laqueuille (since July 2014) and Montluçon - Eygurande-Merlines (since March 2008). Only the first is on our map in full.
- **Busseau-sur-Creuse - Felletin,** closed for good on 31 August 2025: nobody pays for the 50 to 80 million euros of works it needs. The admin had its route deleted, and the two lines at Busseau-sur-Creuse joined (2 January 2027).
- **The Train touristique de l'Albret,** Nérac - Mézin, closed for good (notice of 2 July 2024).
- **Goods lines:** Laluque - Tartas, Poitiers - Chalandray, La Gorp - Ambès, Mignaloux-Nouaillé - Jardres, La Teste - Cazaux, Aiffres - Prahecq, Bersac - Bessines-sur-Gartempe, the ports of La Pallice, Bassens, Le Verdon and Bayonne, and the industry round Lacq.
- **Curves without booked trains:** Bordeaux (Pessac - Agen), Beillant (Jonzac - Cognac) and the works link at Villognon. The link at Juillé is a second way for trains towards Paris, and has a note.
- **Rail bikes:** Périgord vert, Chauvigny, Saintonge, Bussière-Galant and Bosmoreau-les-Mines.
- **Steam and railcar excursions** run over lines with regular trains.
- **Yards, works and other goods tracks** have notes by place, and were not searched for by name.

### Open ends

| End              | Point             | The line that ends there | For              |
| ---------------- | ----------------- | ------------------------ | ---------------- |
| Irun             | -1.80077,43.33937 | from Hendaye             | Spain            |
| Irun Ficoba      | -1.78621,43.34953 | from Hendaia             | Spain            |

Royan, Arcachon, Pointe de Grave, Sarlat, Mont-de-Marsan, Bedous, Saint-Jean-Pied-de-Port, Ussel, Objat, Saint-Yrieix la Perche, Saillat-sur-Vienne, La Rochelle - Porte Dauphine and the tourist lines are ends of lines.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **After 22 January 2027:** whether Renfe's trains to Hendaye have started, and on which track. TGVs to Irun were announced for January as well, without a confirmation.
- **Spring 2027:** the calendars of the tourist railways. The trains from Marcenais may turn at the Moulin de Charlot, before Guîtres.
- **July 2027:** the trains of the summer, and those of weekends between Thouars and La Roche-sur-Yon.
- **December 2027:** more trains between Châtellerault and Poitiers.
- **Threatened lines,** for the state of their track: Guéret - Montluçon, Agen - Périgueux and Thouars - Chantonnay.
- **Pau - Canfranc:** the public inquiry for the reopening beyond Bedous runs from 1 February to 11 March 2027.
- **Brive-la-Gaillarde:** the six lines are joined in pairs on three tracks, so that none cross (the admin's wish, 2 January 2027): Limoges with Tulle, Objat with Saint-Denis-près-Martel, and Niversac with Montauban-Ville-Bourbon. The main line Limoges - Toulouse therefore changes tracks there. With it on one track, four of the lines would end apart. The lines to Saint-Denis-près-Martel and Montauban-Ville-Bourbon share 109 m east of the station.
- **Limoges - Brive-la-Gaillarde and Objat - Brive-la-Gaillarde** run side by side for 3.2 km, each on its own track.
- **Hendaye:** the Spanish trains end on a track of their own gauge, 16 m from the French ones.
- **Saintes:** the lines from Royan and Niort have a track each, though trains run through between them. On one track, either would cross the main line La Rochelle - Bordeaux.
- **Beillant:** the ends are up to 0.7 m from straight across, as the tracks aren't parallel. Three other points along them gave no less.
- **Limoges-Bénédictins:** the lines to Nexon and Brive-la-Gaillarde part 1.5 km south of it, and each runs into the station on its own track. The main line Paris - Toulouse runs through on one (the admin's wish, 2 January 2027).
- **Saint-Benoît [junction]:** no switch serves all four routes. The line to Limoges starts 4 m beside the point of the others.
- **Ends on sidings:** at Limoges-Bénédictins (from Poitiers), Pau (from Bedous) and Saint-Sulpice-Laurière (to Montluçon-Ville). The free main tracks there lie beyond another line, or give a path that turns back.
- **The crossings at Fontaine-le-Comte, La Couronne, La Grave-d'Ambarès, north of Poitiers and at Saumur** are on two levels.

## Normandie, Bretagne, Pays de la Loire

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 25, 26, 27 and 28) and the web were gone through. Of the 88 routes 80 are regular and 8 are heritage. Two of the heritage routes are inactive. None is special. With this part France is complete.

### Where lines are split

- **High-speed line Le Mans - Rennes:** **Connerré [east junction]**, **La Milesse [west junction]**, **Auvers-le-Hamon [east junction]** and **[west junction]**, **Bonchamp-lès-Laval [junction]**, **Loiron [junction]** and **Cesson-Sévigné [junction]**.
- **Its links:** **Connerré [west junction]** and **La Milesse [south junction]** for Le Mans, **Auvers-le-Hamon [south junction]** and **Sablé-sur-Sarthe [junction]** for Angers, **Laval [junction]** and **Saint-Berthevin [junction]** for Laval.
- **Rouen:** **Rouen [junction]**, east of the tunnels, where the lines to Oissel and Abancourt part. Rouen Rive-Droite is no split, so the approved route from Abancourt now ends at the junction.
- **Folligny:** Folligny itself, for the lines to Argentan and Dol-de-Bretagne, and **Folligny [junction]** for Granville and Coutances.
- **Redon:** Redon, and **Saint-Nicolas-de-Redon [north]** and **[south junction]**, the triangle between Rennes, Nantes and Redon.
- **Rennes:** Rennes and **Rennes [junction]**, where the lines to Saint-Malo and Lamballe part.
- **Nantes** is a split for five lines. **Angers** and **Laval** are none, as their lines part outside them: **Angers [junction]** (Saumur, Sablé-sur-Sarthe) and the junctions named above.
- **Le Mans:** Le Mans and **Le Mans [junction]**, where the lines to Alençon and Laval part.
- **Guingamp [junction]**, 1.3 km west of Guingamp, for Paimpol and Carhaix, and **Brech [junction]**, north of Auray, for Pontivy.
- **At the stations:** Bréauté - Beuzeville, Malaunay - Le Houlme, Oissel, Serquigny, Lisieux, Mézidon - Canon, Lison, Argentan, Surdon, Dol-de-Bretagne, Lamballe, Plouaret - Trégor, Landerneau, Auray, Savenay, La Possonnière, Cholet, Saumur, Clisson, Sainte-Pazanne and La Roche-sur-Yon.
- **Not split:** Quimper, as one train a day runs through it from Brest to Nantes, so Landerneau - Brech [junction] is one route. Nor where only the number of trains changes, as at Caen, Le Croisic's line at Saint-Nazaire, or Morlaix.

### Types decided

- **Heritage & tourist:** Cocherel - Breuilpont, Connerré - Beillé - Tuffé Plan d'eau, Les Herbiers - Mortagne-sur-Sèvre, Gouarec - Bon Repos, Brech [junction] - Pontivy (the Napoléon Express) and Étretat - Les Loges, and two that are inactive:
  - Carteret - Portbail, whose trains stopped after the season of 2026, without a date for their return. The last day, 31 October, is unsure.
  - Bonnétable - Tuffé Plan d'eau, where the trains of the line from Connerré - Beillé no longer go because of the state of the track. They ended at Prévelles by June 2025, and have ended at Tuffé since 14 August 2025, when the prefecture suspended the line for nine days. The railway wants to go back to Bonnétable, without a date.
- **Regular, in summer alone:** Quiberon - Auray, and Dives - Cabourg - Trouville - Deauville, which has trains at weekends in spring and autumn as well.

### No routes for

- **Guingamp - Paimpol's steam trains** (La Vapeur du Trieux) run on a line with regular trains. They stopped in August 2026.
- **Lines without passenger trains:** Le Havre - Rolleville (since 1 September 2024, to become a tram line), Morlaix - Roscoff (since June 2018), Motteville - Saint-Valery-en-Caux, Motteville - Montérolier - Buchy, Gisors - Serqueux, and the direct curve at Folligny (since December 2018). Diverted trains between Paris, Rouen and Le Havre may use Motteville - Montérolier - Buchy and Gisors - Serqueux, without known dates.
- **Goods lines:** Sablé-sur-Sarthe - Château-Gontier, Pont-de-l'Arche - Charleval - Étrépagny, Bréauté - Beuzeville - Port-Jérôme, Dieppe - Penly, Pontivy - Saint-Gérand - Loudéac, Nantes - Cheviré, Rosporden - Concarneau, and the ports of Le Havre, Rouen, Montoir-de-Bretagne, Saint-Nazaire, Brest, Lorient and Cherbourg.
- **Curves without booked trains:** Le Mans (three), Nantes (two), Mézidon - Canon, Rouen, Serquigny, and the goods links at La Milesse and Connerré.
- **Railways too short for a route:** Semur-en-Vallon, the Petit Anjou at Saint-Jean-de-Linières and the museum railway at Langueux.
- **Rail bikes:** Médréac, Condé-sur-Vire, Pont-Érambourg, Commequiers, Bagnoles-de-l'Orne and Saint-Loup-du-Gast. The atlas still shows a tourist train from Pont-Érambourg to Cerisy-Belle-Étoile, and nothing newer names one.
- **Steam excursions,** such as those of the Pacific Vapeur Club at Sotteville, run over lines with regular trains.
- **Yards, works and other goods tracks** have notes by place, and were not searched for by name.

### Open ends

None: the lines from the other parts are all joined. Le Havre, Fécamp, Dieppe, Trouville - Deauville, Dives - Cabourg, Cherbourg, Granville, Saint-Malo, Paimpol, Carhaix, Lannion, Brest, Quiberon, Le Croisic, Châteaubriant, Pornic, Saint-Gilles-Croix-de-Vie, Les Sables d'Olonne and the museum lines are ends of lines.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **March 2027:** the new timetable of Normandie, from the 1st, and the dates of the works between Guingamp and Carhaix.
- **January 2028:** the trial of direct trains between Caen and Rouen over the curve at Serquigny.
- **2030:** Cholet - Les Herbiers, which is hoped for by then.
- **Châteaubriant:** the trains from Rennes and the tram-train from Nantes have a terminal station each, 16 m apart. The track between them has a note.
- **Serquigny and Argentan:** the ends are 0.8 and 0.5 m from straight across, as the tracks aren't parallel. Both lie on the points that `lab tracks` gives.
- **Lines that share track into a station,** where `lab best` found nothing better:
  - Oissel (1.2 km, to Serquigny and Mantes-la-Jolie): the second main track is free, and a platform track leads to it. But from there the path goes back to the shared track unless a point on the way holds it, and the approval has only the ends. The other free track is a siding.
  - Cholet (0.5 km): the only free track is a siding.
  - Redon (0.7 km): on the free main track, the line to Nantes would cross the one to Rennes. The line to Rennes would end 4 m beside the point of the other two at Saint-Nicolas-de-Redon [north junction].
  - Landerneau (0.4 km): every other pair shares as much or more.
  - Surdon (26 m): with the line to Dreux on the free track, it would no longer share a point with the line from Argentan, whose trains run on. With the line to Le Mans there, the two would cross.
- **Dol-de-Bretagne:** the four lines are joined in pairs on two tracks, so that none cross (the admin, 2 January 2027): Saint-Malo with Lamballe, and Folligny with Rennes. The main line Saint-Malo - Rennes therefore changes tracks there. In return the lines to Dol-de-Bretagne and Rennes touch at one switch 0.4 km east of Lamballe.
- **Connerré - Beillé and Guingamp [junction]:** the main line runs past both without a split, as the line that ends there has a track of its own beside it.
- **The crossings at Connerré and La Milesse** are on two levels. At Guingamp [junction] the line to Paimpol leaves to the north and so crosses the main line.
- **Longer without the other routes:** the approval finds Auvers-le-Hamon [west junction] - [east junction], Cesson-Sévigné [junction] - Saint-Berthevin [junction] and Loiron [junction] - Bonchamp-lès-Laval [junction] with a slightly different path, and accepts all three.
