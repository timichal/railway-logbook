# Switzerland

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Switzerland are in `data/egtre/pages/`.

|     | Part                                                                                                                      | Area           | Routes | State                                  |
| --- | ------------------------------------------------------------------------------------------------------------------------- | -------------- | ------ | -------------------------------------- |
| 1   | North: Basel (both), Aargau, Zürich                                                                                       | `CH-north`     | 119    | Done, all approved on 31 December 2026 |
| 2   | East: Schaffhausen, Thurgau, St. Gallen, both Appenzells, Glarus, Graubünden, Luzern, Zug, Schwyz, Uri, Ob- and Nidwalden | `CH-east`      | 102    | Done, all approved on 31 December 2026 |
| 3   | Middle: Bern, Solothurn, Jura, Neuchâtel, Fribourg                                                                        | `CH-middle`    | 127    | Done, all approved on 31 December 2026 |
| 4   | South-west: Vaud, Genève, Valais, Ticino                                                                                  | `CH-southwest` | 94     | Done, all approved on 31 December 2026 |

Eight more were made with the neighbours, from Austria and Germany to the first station in Switzerland.

## The timetable

- `data/gtfs/ch` holds the trains of every operator, version of 19 December 2026, for the timetable year from 13 December 2026 to 11 December 2027: https://data.opentransportdata.swiss/en/dataset/timetable-2027-gtfs2020/permalink (free, no login).
- Made with `node --max-old-space-size=12000 ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/ch --rail=91-19-B-j27-1,93-25-j27-1 <zip>`. The two routes named are the lines to Waldenburg and to the Dolder in Zürich, which the feed doesn't list as trains.
- `stop_times.txt` is 98 MB. GitHub refuses a file over 100 MiB and warns from 50 on.
- **The European Sleeper is not in it** (Brussel - Milano). Its days are on https://www.europeansleeper.eu/milan.
- **Works are in it only in part.** See the closures below.
- `lab todo` lists links that are no gaps, as fast trains pass many stations. `linkGaps.mts` tells the real ones.

## Look out for

- **Liestal - Waldenburg** (Waldenburgerbahn) is `railway=tram` in OSM since 22 November 2026, and was light rail before (changeset 192300894). So its track is not on the map, and the route is an OSM error, drawn along the track in OSM (decided on 30 December 2026). Other railways may be changed in the same way.
- **Two ways between the same places** are common round Zürich. The approval finds a path again from the ends alone, so the longer of two ways needs an end on track of its own.

Closures of 2027 and 2028 in the north, from the works list of all Swiss railways, https://www.oev-info.ch/sites/default/files/2026-10/baustellen_isb_2027.xlsx (October 2026). The timetable data doesn't show the first two, and no announcement by the railways themselves was found:

| Line                                  | Without trains                             |
| ------------------------------------- | ------------------------------------------ |
| Adliswil - Langnau-Gattikon           | 1 April to 30 September 2027               |
| Forch - Esslingen                     | 18 July to 8 November 2027                 |
| Hinwil - Bäretswil                    | 1 November to 15 December 2027             |
| Adliswil - Sihlwald                   | 1 June to 30 November 2028                 |
| Berikon-Widen - Dietikon              | 1 May to 10 July 2028                      |
| Sissach - Olten, by Läufelfingen      | weekends in January 2027                   |
| Wohlen - Muri, Hendschiken - Lenzburg | weekends from 20 February to 14 March 2027 |
| Männedorf - Stäfa                     | weekends from 27 March to 18 April 2027    |
| Birmensdorf - Bonstetten-Wettswil     | weekends from 24 April to 7 May 2027       |

In the east, from the same list and from the railways:

| Line                               | Without trains                                                             |
| ---------------------------------- | -------------------------------------------------------------------------- |
| Rheineck - Walzenhausen            | from 8 March 2027. Driverless trains from 2028                             |
| Arth-Goldau - Rigi Staffel         | 5 to 23 April 2027                                                         |
| Zuoz - Zernez                      | 12 April to 15 May 2027                                                    |
| Reichenau-Tamins - Disentis/Mustér | 16 April to 3 May 2027, still being examined                               |
| Sulgen - Bischofszell Stadt        | 2 July to 16 August 2027                                                   |
| Wolhusen - Luzern Littau           | 5 July to 14 August 2027                                                   |
| Klosters Platz - Davos Platz       | 23 August to 15 October 2027                                               |
| Oberwald - Realp                   | 1 September to 30 November 2027 or the timetable change, and again in 2028 |
| Cavaglia - Tirano                  | 4 October to 26 November 2027, still being examined                        |
| Chur - Untervaz-Trimmis (RhB)      | 15 to 25 October 2027                                                      |
| Schaffhausen - Singen              | 8 days between 15 October and 10 December 2027                             |

In the middle, from the same list, EGTRE and the railways. The timetable data doesn't show most of them:

| Line                                    | Without trains                                                      |
| --------------------------------------- | ------------------------------------------------------------------- |
| Sonceboz-Sombeval - Tavannes - Moutier  | until 3 September 2027. The track is missing in OSM                 |
| Tramelan - Tavannes                     | until 3 September 2027 (timetable) or 11 December 2027 (list)       |
| Tramelan-Chalet - Tramelan              | 4 January to 3 September 2027                                       |
| Les Brenets - Le Locle                  | until 7 March 2027, after an accident                               |
| Spiez - Interlaken Ost                  | 30 March to 15 May 2027. Fewer trains beyond West until summer 2028 |
| Oberbipp Industrie - Niederbipp (asm)   | 43 days from 3 July 2027                                            |
| Niederbipp - Bannwil (asm)              | 50 days from 3 July 2027                                            |
| Büren zum Hof - Biberist (RBS)          | 3 July to 7 August 2027                                             |
| Gruyères - Montbovon                    | 5 July to 1 August 2027                                             |
| Châtel-St-Denis - Vuadens               | 2 to 25 August 2027                                                 |
| Solothurn West - Oberdorf SO            | 30 August to 8 November 2027                                        |
| Auvernier - Boudry (Littorail)          | in part from March to October 2027, or in 2028                      |
| La Chaux-de-Fonds - Les Ponts-de-Martel | 1 March to 15 October 2028                                          |

In the south-west, from the timetable data, the same list, EGTRE and the railways. Where the list has other dates than the timetable, the timetable's are given:

| Line                                | Without trains                                                       |
| ----------------------------------- | -------------------------------------------------------------------- |
| Orbe - Chavornay                    | until 12 June 2027, then over a new curve                            |
| Cadenazzo - Luino                   | 27 December 2026 to 28 January 2027                                  |
| Haut-de-Caux - Rochers-de-Naye      | most Mondays and Tuesdays from January to March 2027                 |
| Monthey - St-Gingolph               | 5 April to 5 September 2027 (list only)                              |
| Martigny - Les Marécottes           | 3 May to 13 June 2027. The list has 26 April to 23 May               |
| Martigny - Martigny-Croix           | 28 June to 8 August 2027                                             |
| Cheseaux - Bercher (LEB)            | 3 to 9 July 2027, and Echallens - Bercher until 8 August             |
| Bière - Apples, L'Isle - Apples     | 3 July to 22 August 2027 (timetable only)                            |
| Nyon - La Cure                      | 3 July to 22 August 2027, still being examined (list only)           |
| Ponte Tresa - Agno                  | 2 to 21 August 2027                                                  |
| Vallorcine - Le Châtelard-Frontière | 27 September to 3 December 2027                                      |
| Le Châtelard-Frontière - Martigny   | 4 October to 28 November 2027. The list has 11 October to 5 December |
| Zermatt - Gornergrat                | 8 to 19 November 2027                                                |

Between Biel/Bienne and Grenchen Süd the S20 is replaced by buses until further notice, as an embankment is damaged. The other trains run.

Stops closed: Waldburg until 15 May 2027, Neue Forch from 26 February 2027, and Wildpark-Höfli from 2027 to June 2028.

## The north

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 67, 68 and 69) and the web were gone through. Of the 127 routes 119 are regular, 1 of them an OSM error, 4 special and inactive, 3 heritage, and one is the night train's way through Basel, counted as regular.

### Where lines are split

- **Basel:** no split between Basel SBB and Muttenz. The European Sleeper has a route of its own, Basel Badischer Bahnhof - Muttenz, as it passes Basel without a stop, by the goods line.
- **Olten:** **Olten [north junction]** for the lines by the Hauenstein base tunnel and by Läufelfingen, **[east junction]** for Aarau.
- **Aarburg:** the triangle has **Aarburg [west junction]** and **[south junction]**, and Aarburg-Oftringen in the north.
- **Rothrist:** no split for the high-speed line from **Wanzwil [junction]**. It runs beside the old line for only 2.4 km, on its own tracks.
- **Däniken - Aarau** has two routes, by Schönenwerd and by the Eppenberg tunnel. Their tags tell them apart.
- **Lenzburg:** **Hendschiken [junction]** for the lines to Hendschiken and Othmarsingen.
- **Zürich Hauptbahnhof - Zürich Oerlikon** has two routes, by Wipkingen and by the Weinberg tunnel, and a third goes by Zürich Hardbrücke. The notes tell them apart.
- **Zürich - Thalwil:** the Zimmerberg tunnel is 0.3 km longer than the way by the lake, and the approval would take the shorter. So it is split at **Zürich Wiedikon [junction]**, just inside the tunnel's own track.
- **Opfikon - Bassersdorf [junction]** has two routes, by Kloten and by the airport.
- **Eglisau - Neuhausen** is one route across Germany, with Jestetten and Lottstetten.
- **The Sihltal line:** Zürich Giesshübel, where the Uetliberg line and the museum trains leave.

### Types decided

- **Heritage & tourist:** Zürich Wiedikon - Zürich Giesshübel and Sihlwald - Sihlbrugg (Zürcher Museumsbahn), Hinwil - Bauma (DVZO).
- **Regular:** Uetliberg - Zürich Giesshübel and Römerhof - Dolder, as commuters' lines with trains all day, all year. Rehalp - Esslingen (Forchbahn) is a Tram-train.

### No routes for

- **Goods lines and curves:** Mellingen - Wettingen by Baden Oberstadt, Laufenburg - Koblenz, the curves at Birr and Brugg, and the lines to the ports of Basel.
- **The curve at Zürich Altstetten towards Wiedikon:** special trains only, one of them in May 2026. The lines with dated diversions in 2026 have inactive routes (Special, "Diversions") since 30 December 2026: Zürich Altstetten - Zürich Hard [junction], Zürich Seebach - Glattbrugg and - Opfikon, and Killwangen-Spreitenbach - Würenlos.
- **The marshalling yard at Dietikon:** trains to a railway show are planned for 29 and 30 May 2027, a single event.
- **Park, mine and field railways:** Schinznach, Rümlang, Herznach, Käpfnach and Otelfingen.
- **Yards and works sidings** have notes by place, and were not searched for by name.

### Open ends

| End                     | Point            | The line that ends there | For    |
| ----------------------- | ---------------- | ------------------------ | ------ |
| Saint-Louis (Haut-Rhin) | 7.55534,47.59012 | from Basel St. Johann    | France |

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Spring 2027:** whether the railways announce the closures of the Sihltal line and the Forchbahn, and whether the museum trains to Sihlbrugg run in the meantime.
- **Basel Badischer Bahnhof - Muttenz:** the European Sleeper's way rests on EGTRE alone.

## The east

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 68, 69, 72 and 73) and the web were gone through. Of the 102 routes 99 are regular and 3 heritage.

### Where lines are split

- **Sargans:** **Trübbach [junction]** for the two ways into Sargans, and **Sargans [junction]**, 0.8 km south-east of the station, where they meet the lines from Ziegelbrücke and Landquart at one point (the admin, 30 December 2026). No split at the station, which lies between the lines, with platforms on both. The eastern loop is for the trains between Buchs SG and Zürich, which would have to reverse otherwise.
- **Luzern:** **Luzern [junction]** at Fluhmühle, where the lines from Emmenbrücke, Rotkreuz and Wolhusen meet.
- **Zug:** **Zug Chollermüli**, where the line from Affoltern am Albis comes in. The lines meet in a V at Zug itself, so all three routes end 0.1 km north of the middle of the station, where the tracks are 14 m apart (decided on 31 December 2026).
- **The Gotthard:** **Rynächt [junction]** and **Pollegio [junction]** for the base tunnel and the old line. At Pollegio each has an end on its own track, 14 m apart. The junction is needed: one IC2 a day each way changes there between the base tunnel and Biasca.
- **The Vereina tunnel:** the triangle at its south end is **Sasslatsch [junction]**, Susch and Sagliains.
- **Romanshorn, St. Gallen St. Fiden, Rorschach:** no [junction], as each line runs into the station on its own track.
- **Not split:** at Disentis/Mustér, Thusis and Davos Platz, where many trains terminate but nothing branches. So Andermatt - Reichenau-Tamins is one route of 78 km.
- **Landquart - Chur** has two routes, the standard-gauge line and the narrow-gauge one, side by side for 9 km. Each has its own stations. They stay two, as they run apart elsewhere (decided on 31 December 2026).
- **Oberwald - Realp** has two, the base tunnel and the steam railway across the pass, each with its own stations.

### Types decided

- **Regular:** Pilatus Kulm - Alpnachstad, though it runs only from May to November (decided on 30 December 2026).
- **Heritage & tourist:** Oberwald - Realp (Dampfbahn Furka-Bergstrecke), Etzwilen - Ramsen and Sursee - Triengen-Winikon.
- **Regular:** all lines of the Rigi Bahnen, as their trains run by the timetable all year, though mostly for tourists (decided on 30 December 2026). So there is no split at Rigi Kaltbad-First, only at Rigi Staffel. Rorschach - Heiden, Rheineck - Walzenhausen and Altstätten Stadt - Gais lead to villages too.
- **Tram-train:** the Appenzeller Bahnen's St. Gallen - Gais - Appenzell and Schülerhaus - Trogen. Between them the trains run along tram tracks through St. Gallen, which are not on the map.

### No routes for

- **The curve at Romanshorn** that avoids the station: no booked trains, but diverted ones whenever the line to Feldkirch is closed. Its note says so.
- **The car trains** between Klosters Selfranga and Sagliains.
- **Steam and historic trains on lines with regular trains:** Romanshorn - Rorschach (Mittel-Thurgau-Bahn), the Rhaetian Railway, the Rigi and the Erlebniszug San Gottardo.
- **The Rheinbähnle at Widnau:** its trains stay in Austria since the bridge at Wiesenrain was closed in 2024.
- **Park, mine, field and garden railways:** the Steiner Liliputbahn, Locorama, Körbligen, Schleitheim, Sachseln and the zoo in Rapperswil have notes. The mine train of the Gonzen at Sargans (2 km, for guided tours) is not on the map. Nameless garden railways have none.
- **Yards and works sidings** have notes by place, and were not searched for by name.

### Open ends

| End    | Point            | The line that ends there                | For   |
| ------ | ---------------- | --------------------------------------- | ----- |
| Tirano | 10.16644,46.2158 | from Campocologno, on the RhB's station | Italy |

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Schaffhausen - Thayngen** is drawn through the goods yard of Schaffhausen, a few metres shorter than the main tracks beside it, which the trains use. The approval would find the same way again.
- **Spring 2027:** whether the closures still being examined come, at Disentis/Mustér and on the Bernina line.
- **Altstätten Stadt - Gais** is to run until about 2035, and then to give way to buses.

## The middle

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 67, 68, 71 and 72) and the web were gone through. Of the 127 routes 124 are regular and 3 heritage. 3 have incomplete track.

### Where lines are split

- **Bern, the east:** **Löchligut [junction]**, where the lines to Zollikofen and Olten and the curve towards Thun meet, and **Bern Wankdorf [junction]**, 600 m beyond the station. No split at Wylerfeld or at the station of Bern Wankdorf, as the lines to Löchligut and to Thun run there 30 to 40 m apart.
- **Bern, the west:** the lines from Kerzers and Flamatt run to Bern, each on its own track, with no split at Weyermannshaus. Those from Schwarzenburg and Thun by Belp end side by side on the lower level of Bern Europaplatz, and one route goes on to Bern (decided on 30 December 2026).
- **The high-speed line:** **Mattstetten [south junction]**, where the trains to Burgdorf leave it, and **Wanzwil [junction]**. A route of 0.8 km leads from there to **Mattstetten [north junction]** on the old line (decided on 30 December 2026).
- **Neuchâtel:** no split at Vauseyon, 1.3 km before it, where the line from La Chaux-de-Fonds joins the one from Auvernier: each has a track of its own from there (decided on 30 December 2026). The former is split at Chambrelien, where the trains reverse.
- **Kerzers:** all routes end at the one point where the two lines cross on the level.
- **Muntelier-Löwenberg** is the split for the lines from Murten/Morat to Kerzers and to Ins.
- **The Lötschberg:** **Wengi-Ey [junction]** for the base tunnel and the mountain line. The base tunnel has its own track from there, past Frutigen, and its route ends 6 m beside the others. The mountain line is split at Kandersteg, where the car trains start: the way from Wengi-Ey to Brig is 11 km shorter through the base tunnel, and the approval would take it. **St. German [junction]** is the south end of the base tunnel.
- **Emmental:** Hasle-Rüegsau, Ramsei and **Emmenmatt [junction]**. Sumiswald-Grünen is where the museum trains go on.
- **Two routes with the same ends:** Solothurn - Niederbipp, the main line and the narrow-gauge one, which run apart.
- **One route for both gauges:** Niederbipp - Oensingen, where the narrow-gauge line runs beside the main one for its 2 km. The user note names it, and its track has a note (decided on 31 December 2026).
- **Where the trains reverse:** Combe-Tabeillon, Grindelwald Grund, Chambrelien and Meiringen. The two routes end on neighbouring tracks.
- **Not split:** Spiez - Interlaken Ost at Interlaken West, Bulle - Montbovon at Gruyères, and Wengi-Ey - Kandersteg at Frutigen, where only the number of trains changes.
- **Belp and Münsingen:** the two lines into Thun run side by side for 3.1 km and are not split.

### Types decided

- **Regular:** Wilderswil - Schynige Platte and Brienz - Brienzer Rothorn, though they run only in summer (decided on 30 December 2026).
- **Heritage & tourist:** Sumiswald-Grünen - Huttwil and - Wasen i.E. (Emmentalbahn), and Saint-Sulpice - Fleurier (Vapeur Val-de-Travers).
- **Regular:** Lauterbrunnen - Kleine Scheidegg - Grindelwald Grund - Grindelwald and Kleine Scheidegg - Jungfraujoch, as at the Rigi (decided on 30 December 2026). No split at Wengen, as both halves are Regular.
- **Regular:** Grütschalp - Mürren, as the way into a village without a road.

### No routes for

- **The line through the yard of Biel/Bienne,** Bözingenfeld - Brügg: diverted trains on two weekends in 2023, and none since.
- **Solothurn - Arch:** goods trains only. The line to Büren an der Aare is cut in Büren.
- **Laupen BE - Gümmenen:** rail bikes.
- **Interlaken Ost - Bönigen** and **Courtemaîche - Bure:** the BLS workshops and the army.
- **Tram line 6, Worb Dorf - Gümligen:** a tramway in OSM, and so not on the map.
- **Steam and historic trains on lines with regular trains:** Oensingen - Balsthal (OeBB Historic), La Traction in the Jura and Dampfbahn Bern.
- **Garden and park railways:** Thun, the Gurten, Valangin and Lenk.
- **Yards and works sidings** have notes by place, and were not searched for by name.

### Open ends

| End        | Point            | The line that ends there     | For    |
| ---------- | ---------------- | ---------------------------- | ------ |
| Delle      | 7.01012,47.50557 | from Boncourt                | France |
| Morteau    | 6.60473,47.05363 | from Le Locle-Col-des-Roches | France |
| Pontarlier | 6.35327,46.90050 | from Travers                 | France |

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **September 2027:** whether OSM has the track back between Sonceboz-Sombeval, Tavannes and Moutier, and between Tramelan and Tavannes. Then the three routes need a re-pick.
- **Wengen - Kleine Scheidegg - Grindelwald:** the timetable data has no trains from 1 June 2027 on.
- **Les Brenets - Le Locle** is to close in 2031.

## The south-west

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 67 and 70 to 73) and the web were gone through. Of the 94 routes 90 are regular, 3 heritage and 1 special. None has incomplete track.

### Where lines are split

- **Genève:** **Furet [junction]** and **Jonction [junction]**, the corners of the triangle between the lines to the airport, to La Plaine and to Lancy-Pont-Rouge. The line from the airport has its own track to Furet, 8 m beside the one from La Plaine.
- **Lausanne, the west:** Denges-Echandens, Bussigny and Renens, the corners of the triangle for the trains that leave out Lausanne. **Daillens [junction]** is where the lines to Yverdon-les-Bains and Vallorbe part.
- **Lausanne, the east:** Puidoux, for the line down to Vevey.
- **Saint-Maurice [junction]:** where the line from Saint-Gingolph joins.
- **Bellinzona, the north:** **Giustizia [junction]**, where the way through Biasca and the way past it meet again. Both start at Pollegio [junction], so two routes have the same ends, 8 m apart.
- **The Ceneri:** **Vigana [junction]** and **Vezia [junction]** for the base tunnel. The mountain line is split at Rivera-Bironico, as the approval would take the shorter way through the base tunnel.
- **Cadenazzo** splits the lines from Locarno and Luino, which part 1.5 km west of it. Each has a track of its own to the station (decided on 30 December 2026).
- **One route for both gauges:** Visp - Brig, on the main line, as at Niederbipp - Oensingen (decided on 31 December 2026).
- **Where the trains reverse:** Aigle-Dépôt, Les Planches, Monthey-En Place and Chamby (museum trains).
- **Ends on tracks of their own:** Sant'Antonino - Giubiasco at both ends (4 m from the others), Chamby (the museum trains, 14 m from the line to Montbovon), Vigana [junction] (the curve to Giubiasco, 10 m), and Locarno and Zermatt, where the two railways have separate stations.

### Types decided

- **Regular:** Blonay - Les Pléiades, Villars-sur-Ollon - Col de Bretaye, Montreux - Rochers-de-Naye, Zermatt - Gornergrat and Capolago-Riva San Vitale - Monte Generoso Vetta, as at the Rigi (decided on 30 December 2026). The last has trains mostly at weekends in winter. No split at Haut-de-Caux, as both halves are Regular (decided on 30 December 2026).
- **Heritage & tourist:** Pied du Barrage - Les Montuires, and the museum trains Blonay - Chamby and Chamby-Musée - Chamby.
- **Regular:** Aigle - Leysin-Grand-Hôtel and Bex - Villars-sur-Ollon, as the ways into villages.
- **Special:** Lancy-Pont-Rouge - Genève-Stade, for football fans.

### No routes for

- **Capolago Lago:** the last 250 m of the Monte Generoso railway. No regular trains since October 2023, only charters.
- **Chiasso - Albate-Camerlata by the Monte Olimpino 2 tunnel:** every passenger train in the timetable calls at Como San Giovanni. Left to Lombardia's part to look at again.
- **Beyond Saint-Gingolph (Suisse),** the line to Évian-les-Bains: closed since 1998, its reopening proposed.
- **Stabio - Valmorea - Malnate:** tourist trains are only proposed.
- **The mine train of the salt mines of Bex, the miniature railways at Le Bouveret and Lausanne-Vidy.**
- **Lausanne's metro lines** M1 and M2.
- **Steam trains on lines with regular trains:** the Vallée de Joux, on 23 May, 6 and 20 June, 21 August, 19 September and 2 October 2027.
- **Nyon - Eysins, the barracks at Bière, Lausanne-Sébeillon:** goods and army tracks.
- **Yards and works sidings** have notes by place, and were not searched for by name.

### Open ends

| End                      | Point            | The line that ends there    | For    |
| ------------------------ | ---------------- | --------------------------- | ------ |
| Pougny-Chancy            | 5.96125,46.14469 | from La Plaine              | France |
| Annemasse                | 6.23685,46.19980 | from Chêne-Bourg            | France |
| Labergement-Sainte-Marie | 6.28035,46.77660 | from Vallorbe               | France |
| Vallorcine               | 6.93276,46.03243 | from Le Châtelard-Frontière | France |
| Iselle di Trasquera      | 8.20701,46.20691 | from Brig                   | Italy  |
| Re                       | 8.53910,46.12736 | from Camedo                 | Italy  |
| Pino-Tronzano            | 8.73688,46.09867 | from Ranzo-S. Abbondio      | Italy  |
| Cantello-Gaggiolo        | 8.90740,45.83782 | from Stabio                 | Italy  |
| Como San Giovanni        | 9.07250,45.80897 | from Chiasso                | Italy  |

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **June 2027:** whether OSM has the new curve at Chavornay. The route Orbe - Chavornay follows the old track, and then needs a re-pick.
- **Yverdon-les-Bains - Sainte-Croix:** works are announced, but no dates were found that could be read. The railway's own page and sbb.ch refuse automated reading.
