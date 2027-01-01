# France

Read with `README.md` and `BRIEF.md`. EGTRE's pages on France are in `data/egtre/pages/`, one for each region and one with general information.

|     | Part                                            | Area                 | Routes | State              |
| --- | ----------------------------------------------- | -------------------- | ------ | ------------------ |
| 1   | Grand Est                                       | `FR-grand-est`       | 118    | Done, all approved |
| 2   | Hauts-de-France                                 | `FR-hauts-de-france` | 112    | Done, all approved |
| 3   | Île-de-France                                   | `FR-ile-de-france`   |        |                    |
| 4   | Bourgogne-Franche-Comté and Centre-Val de Loire | `FR-centre`          |        |                    |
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
| Transilien        | lines H, K and P and RER D only                                                           | 30 January 2027 | https://eu.ftp.opendatasoft.com/sncf/gtfs/transilien-gtfs.zip                                                                                                            |

Made with these three commands, run with the zips in the folder of the command, and Transilien's unzipped into `transilien/`:

```
node --max-old-space-size=8000 ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/fr --rail=FR:Line::546D29B5-FB72-4019-AF68-E23251A25790:,FR:Line::7DEDA169-CB7D-44BD-B486-B1049617B446:,FR:Line::c1be0e08-29ef-4c9a-9362-ffc94292f082: sncf.zip eurostar.zip trenitalia.zip
node ai-routes/tools/frenchFeed.mjs ai-routes/data/gtfs/fr
node --max-old-space-size=8000 ai-routes/tools/appendFeed.mjs ai-routes/data/gtfs/fr 4 transilien --routes=IDFM:C01737,IDFM:C01738,IDFM:C01730,IDFM:C01728
```

- **The three routes named** are tram-trains, which the feed lists as trams: Sarreguemines - Saarbrücken, Mulhouse - Thann and Nantes - Châteaubriant.
- **`frenchFeed.mjs`** tells the buses from the trains. SNCF lists replacement buses as trips of the train's own line, and the script gives them routes of their own.
- **Transilien:** only the lines that leave Île-de-France towards the north are in, as the feed is big and covers one month. The other lines come with Île-de-France: watch the size of `stop_times.txt` then, now 77 MB, as GitHub takes files up to 100 MB. Line J, Pontoise - Gisors, was counted straight from the feed (14 trains a day, 9 on Saturdays, 8 on Sundays).
- **Counted for** Wednesday 20 January, 14 April and 16 June, Saturday 23 and Sunday 24 January 2027.
- **The summer of 2027** isn't published. July and the trains after 30 June have to be looked up again.
- **Trains without a stop give no way.** Where a TGV can take two ways, the times and EGTRE decide, and the AI note says so.
- **For later parts,** found but not in it: the rest of Transilien, Renfe's trains to France (https://ssl.renfe.com/gtransit/Fichero_AV_INT/Renfe_AVE_Int.zip, with spaces after its values), BreizhGo's TER, and an old feed of the Chemins de fer de la Corse.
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
- **The curve at Culmont-Chalindrey** between Dijon and Torcenay. 17 trains between Nancy and Dijon leave out the stop there, mostly at weekends from 21 February to 6 June 2027. Their times are those of the trains that stop and reverse, so the way isn't known. See it again with the line to Dijon.
- **Narrow-gauge trains in sites:** the fort of Villey-le-Sec, part of the guided visit, and the Val de Passey, whose track is being taken up. Miniature railways in parks.
- **Other goods lines, yards and works sidings** have notes by place, and were not searched for by name.

### Left for the next parts

- **Bourgogne-Franche-Comté:** Culmont-Chalindrey - Dijon, the high-speed line west of Petit-Croix [junction], the line by Belfort to Petit-Croix, and Belfort - Lure. From Petit-Croix [junction] the line to Mulhouse is made.

### Open ends

| End                    | Point            | The line that ends there                          | For                     |
| ---------------------- | ---------------- | ------------------------------------------------- | ----------------------- |
| Longueville            | 3.25025,48.51360 | from Chaumont [junction]                          | Île-de-France           |
| Culmont - Chalindrey   | 5.44312,47.81000 | from Chaumont [junction] and Torcenay [junction]  | Bourgogne-Franche-Comté |
| Lure                   | 6.49256,47.68303 | from Torcenay [junction] and Épinal-Saint-Laurent | Bourgogne-Franche-Comté |
| Petit-Croix [junction] | 6.97350,47.61189 | from Mulhouse-Ville                               | Bourgogne-Franche-Comté |

Fismes, Givet and Verdun are ends of lines.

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

| End                   | Point            | The line that ends there           | For           |
| --------------------- | ---------------- | ---------------------------------- | ------------- |
| Vémars [junction]     | 2.59170,49.07014 | from Croisilles [junction]         | Île-de-France |
| Messy [east junction] | 2.73080,48.96816 | from Champagne-Ardenne TGV         | Île-de-France |
| Gonesse [junction]    | 2.43778,49.00718 | from Creil                         | Île-de-France |
| Aulnay-sous-Bois      | 2.49520,48.93218 | from Laon                          | Île-de-France |
| Trilport [junction]   | 2.96754,48.96828 | from Épernay and La Ferté-Milon    | Île-de-France |
| Persan - Beaumont     | 2.27821,49.14787 | from Creil and Beauvais [junction] | Île-de-France |
| Pontoise              | 2.09518,49.04668 | from Gisors                        | Île-de-France |
| Gisors                | 1.78477,49.28525 | from Pontoise                      | Normandie     |
| Rouen Rive-Droite     | 1.09421,49.44923 | from Abancourt                     | Normandie     |
| Ashford International | 0.87517,51.14333 | from Calais - Fréthun [junction]   | Great Britain |

Le Tréport, La Ferté-Milon and the museum lines are ends of lines.

### To look at again

- **Fives [junction] - Mont-de-Terre [junction]:** whether the TGVs to Tourcoing that pass Lille without a stop go this way. It is the shortest without a reversal. No source says, and the admin does not know either (1 January 2027).
- **The GoVolta train:** its way between Lille – Porte de Douai and Arras, by Lens or by the curve at Avion, which the admin does not know either, and whether it runs daily. The timetable has it daily from 25 January 2027, the press four days a week until April.
- **With Île-de-France:** Aulnay-sous-Bois - Laon, which the line to the airport (CDG Express) may split near Mitry when it opens in 2027.
- **April 2027:** the calendars of the museum railways.
- **Spring and summer 2027:** the reopening of Laon - Hirson, and the summer trains to the coast.
- **At Lille-Flandres, Lille – Porte de Douai and Hautmont** two routes come in on one track, 0.4 to 1.4 km.
