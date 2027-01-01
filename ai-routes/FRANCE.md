# France

Read with `README.md` and `BRIEF.md`. EGTRE's pages on France are in `data/egtre/pages/`, one for each region and one with general information.

|     | Part                                            | Area                 | Routes | State              |
| --- | ----------------------------------------------- | -------------------- | ------ | ------------------ |
| 1   | Grand Est                                       | `FR-grand-est`       | 118    | Done, all approved |
| 2   | Hauts-de-France                                 | `FR-hauts-de-france` | 112    | Done, all approved |
| 3   | Île-de-France                                   | `FR-ile-de-france`   | 146    | Done, all approved |
| 4   | Bourgogne-Franche-Comté and Centre-Val de Loire | `FR-centre`          | 126    | Done, all approved |
| 5   | Auvergne-Rhône-Alpes                            | `FR-rhone-alpes`     |        |                    |
| 6   | Provence-Alpes-Côte d'Azur, Occitanie, Corse    | `FR-south`           |        |                    |
| 7   | Nouvelle-Aquitaine                              | `FR-aquitaine`       |        |                    |
| 8   | Normandie, Bretagne, Pays de la Loire           | `FR-west`            |        |                    |

31 more were made with the neighbours, from Germany, Luxembourg, Belgium, Switzerland and Italy to the first station in France.

## The timetable

`data/gtfs/fr` is made out of four feeds, the first three downloaded on 31 December 2026 and Transilien's on 1 January 2027:

| Feed              | What it has                                                                               | Until           | Where from                                                                                                                                                               |
| ----------------- | ----------------------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| SNCF              | TGV, Intercités, TER of all regions, the foreign trains SNCF sells, and replacement buses | 30 June 2027    | https://eu.ftp.opendatasoft.com/sncf/plandata/Export_OpenData_SNCF_GTFS_NewTripId.zip, from https://transport.data.gouv.fr/datasets/horaires-sncf (ODbL, to be credited) |
| Eurostar          | its own trains                                                                            | 31 March 2027   | https://integration-storage.dm.eurostar.com/gtfs-prod/gtfs_static_commercial_v2.zip                                                                                      |
| Trenitalia France | Paris - Lyon - Milano, Paris - Marseille                                                  | 1 July 2027     | https://thello.axelor.com/public/gtfs/gtfs.zip                                                                                                                           |
| Transilien        | all its lines: RER A to E, H, J, K, L, N, P, R, U and V. No tram-trains                   | 30 January 2027 | https://eu.ftp.opendatasoft.com/sncf/gtfs/transilien-gtfs.zip                                                                                                            |

Made with these four commands, run with the zips in the folder of the command, and Transilien's unzipped into `transilien/`:

```
node --max-old-space-size=8000 ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/fr --rail=FR:Line::546D29B5-FB72-4019-AF68-E23251A25790:,FR:Line::7DEDA169-CB7D-44BD-B486-B1049617B446:,FR:Line::c1be0e08-29ef-4c9a-9362-ffc94292f082: sncf.zip eurostar.zip trenitalia.zip
node ai-routes/tools/frenchFeed.mjs ai-routes/data/gtfs/fr
node --max-old-space-size=8000 ai-routes/tools/appendFeed.mjs ai-routes/data/gtfs/fr 4 transilien --routes=IDFM:C01731,IDFM:C01742,IDFM:C01741,IDFM:C01743,IDFM:C01730,IDFM:C01736,IDFM:C01737,IDFM:C01738,IDFM:C01739,IDFM:C01727,IDFM:C01740,IDFM:C01728,IDFM:C01729,IDFM:C02711
node --max-old-space-size=8000 ai-routes/tools/shortTrips.mjs ai-routes/data/gtfs/fr
```

- **The three routes named** are tram-trains, which the feed lists as trams: Sarreguemines - Saarbrücken, Mulhouse - Thann and Nantes - Châteaubriant.
- **`frenchFeed.mjs`** tells the buses from the trains. SNCF lists replacement buses as trips of the train's own line, and the script gives them routes of their own.
- **Transilien:** the feed covers one month, here 4 to 30 January 2027. `shortTrips.mjs` gives the trips short ids, which brings `stop_times.txt` down to 56 MB, as GitHub takes files up to 100 MB. On the weekend of 23 and 24 January works stop the trains of RER D and line R, so those were counted on 16 and 17 January. Line J, Pontoise - Gisors, was counted straight from the feed (14 trains a day, 9 on Saturdays, 8 on Sundays).
- **The tram-trains** T4, T11, T12, T13 and T14 are in no feed here. How often they run is from Wikipedia.
- **Counted for** Wednesday 20 January, 14 April and 16 June, Saturday 23 and Sunday 24 January 2027.
- **The summer of 2027** isn't published. July and the trains after 30 June have to be looked up again.
- **Trains without a stop give no way.** Where a TGV can take two ways, the times and EGTRE decide, and the AI note says so.
- **For later parts,** found but not in it: Renfe's trains to France (https://ssl.renfe.com/gtransit/Fichero_AV_INT/Renfe_AVE_Int.zip, with spaces after its values), BreizhGo's TER, and an old feed of the Chemins de fer de la Corse.
- **Sites that refuse automated reading:** ter.sncf.com, sncf-connect.com and helloasso.com. Don't work round it. Wikipedia's list of tourist railways (https://fr.wikipedia.org/wiki/Liste_des_chemins_de_fer_touristiques_de_France) is a good start for those.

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
| Gisors                | 1.78477,49.28525 | from Pontoise                    | Normandie     |
| Rouen Rive-Droite     | 1.09421,49.44923 | from Abancourt                   | Normandie     |
| Ashford International | 0.87517,51.14333 | from Calais - Fréthun [junction] | Great Britain |

Le Tréport, La Ferté-Milon and the museum lines are ends of lines.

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

| End       | Point            | The line that ends there          | For       |
| --------- | ---------------- | --------------------------------- | --------- |
| Surdon    | 0.13350,48.66543 | from Plaisir - Grignon [junction] | Normandie |
| Serquigny | 0.71899,49.10743 | from Mantes-la-Jolie              | Normandie |
| Oissel    | 1.10210,49.34305 | from Mantes-la-Jolie              | Normandie |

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

| End                        | Point                                 | The line that ends there                                        | For                  |
| -------------------------- | ------------------------------------- | --------------------------------------------------------------- | -------------------- |
| Bourg-en-Bresse            | 5.21459,46.20003 and 5.21442,46.20001 | from Saint-Amour [junction] and Pont-de-Veyle                   | Auvergne-Rhône-Alpes |
| Saint-Claude               | 5.86026,46.39007                      | from Andelot, the end of the line                               | Auvergne-Rhône-Alpes |
| Montanay [junction]        | 4.87723,45.89295                      | from Grièges [junction], the high-speed line                    | Auvergne-Rhône-Alpes |
| Saint-Germain-au-Mont-d'Or | 4.80451,45.88835                      | from Crêches-sur-Saône [junction]                               | Auvergne-Rhône-Alpes |
| Lozanne                    | 4.68225,45.85401                      | from Paray-le-Monial                                            | Auvergne-Rhône-Alpes |
| Moulins-sur-Allier         | 3.33944,46.56159                      | from Saincaize and Paray-le-Monial                              | Auvergne-Rhône-Alpes |
| Montluçon-Ville            | 2.59596,46.33785                      | from Marmagne [south junction]                                  | Auvergne-Rhône-Alpes |
| Saint-Sulpice-Laurière     | 1.47611,46.04683                      | from Vierzon-Forges                                             | Nouvelle-Aquitaine   |
| Poitiers [junction]        | 0.35004,46.61001                      | from La Celle-Saint-Avant [south junction]                      | Nouvelle-Aquitaine   |
| Jaunay-Clan [junction]     | 0.35528,46.66834                      | from La Celle-Saint-Avant [north junction], the high-speed line | Nouvelle-Aquitaine   |
| Saumur                     | -0.07170,47.26883                     | from La Riche [junction]                                        | Pays de la Loire     |
| Le Mans                    | 0.19217,47.99529                      | from La Membrolle-sur-Choisille                                 | Pays de la Loire     |
| Connerré [west junction]   | 0.44254,48.05110                      | from Chartres [junction]                                        | Pays de la Loire     |
| Connerré [east junction]   | 0.47247,48.05168                      | from Courtalain [junction], the high-speed line                 | Pays de la Loire     |

Avallon, Chinon, Loches, Valençay and the museum lines are ends of lines.

### To look at again

- **Moulins-sur-Allier:** the two ends lie on neighbouring tracks. Put one of them on the point where the line to Clermont-Ferrand starts.
- **Vinzelles [junction] - Varennes-lès-Mâcon [junction]:** whether any booked train takes this link. The times of one or two trains a day speak for it, two undated or older sources against it, and the admin does not know either (1 January 2027).
- **The train to Lyon Perrache in April 2027:** its way is taken from its times.
- **March 2027:** whether the trains to Chinon are back.
- **Spring 2027:** the calendars of the museum railways, most of which are out for 2026 alone, and the works between Clamecy and Corbigny.
- **At Dijon-Ville and Montchanin** two routes come in on one track, 0.5 and 0.1 km.
- **OSM writes** Giévres and Joué-les-Tours, SNCF Gièvres and Joué-lès-Tours. The routes follow OSM.
