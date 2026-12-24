# Austria

Read with `README.md` and `BRIEF.md`. EGTRE's three pages on Austria are in `data/egtre/pages/`.

Made in three parts (decided on 24 December 2026), in this order. All three were entered and approved that day. Leftover track is in `AT.track-notes.json`.

| Part  | Bundesländer                                | Prepare it with                                      |
| ----- | ------------------------------------------- | ---------------------------------------------------- |
| East  | Wien, Niederösterreich, Burgenland          | `lab init AT ai-routes/data/gtfs/at AT-east`         |
| South | Steiermark, Kärnten                         | the same with `AT-south`                             |
| West  | Oberösterreich, Salzburg, Tirol, Vorarlberg | the same with `AT-west`                              |

Kittsee - Bratislava-Petržalka and Marchegg - Devínska Nová Ves were made with Slovakia. The points where they end are in `SLOVAKIA.md`.

The lines around St. Valentin, Steyr, Spital am Pyhrn and Sillian were made with the west, though parts of them are in Niederösterreich and Steiermark. The Taurachbahn, in Salzburg, was made with the south.

## Tram-trains

The Badner Bahn (Wien Oper - Baden Josefsplatz), the Stubaitalbahn (Innsbruck) and the Traunseetram (Gmunden) get a route only where they have left the city's tram tracks, with the tag "Tram-train" (decided on 24 December 2026).

## The timetable

- It covers the whole year, 13 December 2026 to 11 December 2027. The zips come from https://data.mobilitaetsverbuende.at (the admin's login), one for the big railways and one for each Verkehrsverbund, mostly of buses. `mergeFeeds.mjs` makes the trains of several into `data/gtfs/at/`, which holds the whole country:

  `node ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/at --rail=at:vor:1515:,at:stv:9104:,at:vvt:9: <evu> <vor> <verbundlinie> <ooevv> <salzburgverkehr> <vvt>`, each the zip `…_gtfs_<name>_2027.zip`.

  The west was added later, by merging a zip of the folder with its three. So the ids of the older ones have two numbers in front (`1:1:`).

- **evu**, "Fahrplandaten Eisenbahn": ÖBB, Westbahn, Raaberbahn, City Airport Train and Montafonerbahn. The portal names the museum lines of ÖGEG too, but this zip has none.
- **vor**, "Verkehrsverbund Ost-Region": Mariazellerbahn, Citybahn Waidhofen, Wachaubahn, Reblaus Express, Alt-Nagelberg - Heidenreichstein, and the Badner Bahn, which counts as a tram there: hence `--rail`.
- **Not in them**, so look them up: the other lines of the Waldviertelbahn, the Schneebergbahn, and the museum and tourist railways.
- **verbundlinie**, "Verkehrsverbund Steiermark": Graz-Köflacher Bahn, Steiermarkbahn (Weiz, Übelbach, Bad Gleichenberg, Murtalbahn) and the museum tramway at Mariazell, which counts as a tram there. "Verkehrsverbund Kärntner Linien" has only buses, so it isn't needed.
- **ooevv**, "Oberösterreichischer Verkehrsverbund": Stern & Hafferl's lines, that is Linz - Eferding - Peuerbach and Neumarkt-Kallham, the Vorchdorferbahn, the Traunseetram with the line from Vorchdorf, which counts as a train there, and the Atterseebahn.
- **salzburgverkehr**, "Salzburger Verkehrsverbund": Salzburger Lokalbahn and Pinzgauer Lokalbahn.
- **vvt**, "Verkehrsverbund Tirol": Zillertalbahn, and the Stubaitalbahn, which counts as a tram there: hence `--rail`. Innsbruck's tram 6 to Igls, the underground at Serfaus and the Hungerburgbahn are in the zip but not taken in.
- **vmobil**, "Verkehrsverbund Vorarlberg", has only buses, so it isn't needed. The trains there are ÖBB's and the Montafonerbahn's, in evu.
- **Not in them for the west**, so look them up: Achenseebahn, Schafbergbahn, ÖGEG's museum lines, and the other museum and tourist railways.
- **It leaves out most of ÖBB's closures**, and doesn't tell trains from replacement buses: Absdorf-Hippersdorf - Sigmundsherberg (22 March to 5 July 2027), the Kamptalbahn and Wiener Neustadt - Sopron (6 September to 11 December 2027), and others. ÖBB lists them for the whole year: https://infrastruktur.oebb.at/de/geschaeftspartner/schienennetz/snnb/snnb-2027/snnb-2027-anhaenge/uebersicht-baubedingte-einschraenkungen
- **Counting trains:** `hourly.mjs "A>B"` counts every train that calls at both, whichever way it goes between them. Where two lines join the same stations, count in the lab's `tt_day` by a stop on the way, and add up `n`, the number of trips.
- **Not in it either:** RegioJet, whose way through Wien is known only from EGTRE. The City Airport Train is a bus until the S-Bahn tunnel opens again (about November 2027).
- Don't search the timetables of ÖBB or Deutsche Bahn by program, their robots.txt bars it. noen.at refuses automated reading too.

## The south, entered on 24 December 2026

- **Closures** come from ÖBB's list and are in the routes' notes. ÖBB's list doesn't say whether buses run.
- **Villach** has four lines between the main station, Villach Westbahnhof and the Tauern line. The high-level line with platform 8 is a track of the main station, and Villach Süd is a freight yard: both have only a note.
- **Frauental-Bad Gams [junction]:** the old line to Groß St. Florian leaves the new one there. It is inactive since the Koralmbahn opened.
- **`lab check` still lists** as split for nothing: Frauental-Bad Gams [junction], Groß St. Florian, Mixnitz-Bärenschützklamm, Werndorf and Werndorf [junction] (what branches off is inactive), and Rosenbach and Thörl-Maglern (borders).
- **OSM's preserved and narrow-gauge track** was read from `data/extracts/europe/austria.rail.pbf` with osmium, as Overpass refused.
- The atlas (maps 63 and 65) was gone through. It shows a freight line to Gleinstätten that has no track in our map.

**Lines leaving a station in the same direction start on different tracks** wherever it has them (`BRIEF.md`, section 3). This was missed at several stations in the east, and the checks don't list it: `add` and `move` only warn.

## The west, entered on 24 December 2026

- **The lab's track search** found no path for some timetabled links (Pyhrnbahn, both sides of Eferding, Neumarkt-Kallham - Kledt, Linz Untergaumberg - Leonding), but the track is whole. On the Pyhrnbahn the search had started from a siding. `lab todo` goes on listing three of them, and the links that run on through Germany and Italy.
- **Linz Hbf - Asten [junction]** starts at the southernmost track. From any other, the shortest path goes through the freight yard and not on the passenger tracks, and approval, which has only the ends, would find that one.
- **Salzburg Kasern - Salzburg Gnigl**, the curve past Salzburg Hbf, has booked trains, though EGTRE had identified none. The timetable's distances prove it: Linz - Salzburg Süd is 128.9 km for them, and 132.2 km by Salzburg Hbf. A train without a stop at Hbf isn't enough: IC 1142 has none, but its 132.2 km show that it runs through Hbf.
- **The timetable gives each train's distance** (`shape_dist_traveled` in `stop_times.txt`). Compare it where two ways between the same stations differ in length. Linz Ebelsberg - Linz Hbf is as long through the yard as on the main line, so there only the time tells: 10 to 11 minutes for the trains EGTRE lists, 7 for most others. The yard at Linz keeps only a note (decided on 24 December 2026).
- **Fritzens-Wattens - Stans** is there twice: the old line by Schwaz and the new one. At Stans the outer tracks are the old line, and the new line then passes Jenbach on its own tracks.
- **Timelkam, Vöcklabruck [junction], Lambach [junction], Braunau am Inn [junction]:** splits for the lines that branch off there. None at the stations Vöcklabruck and Schärding, where nothing branches off. `lab check` still lists Timelkam as split for nothing, and the borders.
- **Krimml - Mittersill** has only a note, at Bramberg (decided on 24 December 2026): no trains since the flood of 16 July 2021, no track in OSM, and none to return before 2030.
- **Not in the timetable:** the trains of the Außerfernbahn, for which Tirol has a PDF (https://www.vvt.at/data.cfm?vpath=ma-wartbare-inhalte/fahrplan-pdfs/oebb-fahrplaene/41041352), and those of the Bayerische Regiobahn from Kufstein. The Achenseebahn's own site refuses automated reading, so the admin has to look there: trains ran every day in summer 2026, and the dates for 2027 weren't out on 24 December 2026.
- **The Wachtlbahn** (Kiefersfelden - Wachtl) has no track in our map. It has not run since 2017, and its owners don't expect it to: https://de.wikipedia.org/wiki/Kieferer_Grenzbahn. Leave it out when Germany is made too.
- The atlas (maps 61 to 63) was gone through, and OSM's preserved and narrow-gauge track.
- **Weitlanbrunn - Lendorf** was Sillian - Lendorf in the south. It goes on to the last station before the border since the west was made (the admin's yes, 24 December 2026).
- **To Germany, Switzerland, Liechtenstein and Italy:** the lines across those borders were made with the west. Buchs SG - Feldkirch Tosters runs through Liechtenstein as one route, because the app has no such country to tick (decided on 24 December 2026).

## Open ends

Where the next part or country goes on. The next line starts at the same point.

| End                 | Point                 | The line that ends there                        |
| ------------------- | --------------------- | ----------------------------------------------- |
| Břeclav             | 16.89323,48.75399     | from Bernhardsthal                              |
| Šatov               | 16.02600,48.78087     | from Unterretzbach                              |
| České Velenice      | 14.95757,48.76936     | from Gmünd NÖ                                   |
| Hegyeshalom         | 17.14677,47.91325     | from Nickelsdorf                                |
| Sopron              | 16.58691,47.67766     | from Baumgarten-Schattendorf                    |
| Sopron              | 16.58686,47.67763     | from Loipersbach-Schattendorf and Deutschkreutz |
| Fertőszentmiklós    | 16.85998,47.59985     | from Pamhagen                                   |
| Szentgotthárd       | 16.26345,46.95738     | from Mogersdorf                                 |
| Tarvisio Boscoverde | 13.6071757,46.5063495 | from Thörl-Maglern                              |
| Jesenice            | 14.0547711,46.4360166 | from Rosenbach                                  |
| Šentilj             | 15.6569293,46.675102  | from Spielfeld-Straß                            |
| Holmec              | 14.8413751,46.5663639 | from Bleiburg                                   |
| Horní Dvořiště      | 14.4219087,48.6018174 | from Summerau                                   |
| Passau Hbf          | 13.4504723,48.5737324 | from Wernstein                                  |
| Simbach (Inn)       | 13.023009,48.2627065  | from Braunau am Inn                             |
| Freilassing         | 12.9767236,47.8369094 | from Salzburg Liefering                         |
| Kiefersfelden       | 12.190479,47.6098679  | from Kufstein                                   |
| Mittenwald          | 11.2656876,47.4400047 | from Scharnitz                                  |
| Griesen (Oberbay)   | 10.9460865,47.478221  | from Ehrwald-Zugspitzbahn                       |
| Pfronten-Steinach   | 10.5744719,47.5661127 | from Vils Stadt                                 |
| Lindau-Reutin       | 9.7031144,47.5524865  | from Lochau-Hörbranz                            |
| St. Margrethen SG   | 9.6382926,47.4532918  | from Lustenau                                   |
| Buchs SG            | 9.4790597,47.1687597  | from Feldkirch Tosters                          |
| Brennero            | 11.5054307,47.0024431 | from Gries am Brenner                           |
| Vierschach-Helm     | 12.3282498,46.7324143 | from Weitlanbrunn                               |

- **Sopron - Deutschkreutz** is one route. It has to be split at Harka once the Hungarian line to Szombathely is made.
- St. Nikola-Struden and Mariazell are ends of lines. The museum tramway at Mariazell gets no route (decided on 24 December 2026).

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note:

- **July 2027:** does the Wachaubahn run to Weitenegg? It is to start on 3 July 2027.
- **July 2027:** do excursion trains run Perchtoldsdorf - Waldmühle again, once the bridges are repaired?
- **December 2027:** did an excursion train run Tamsweg - St. Andrä-Andlwirt? None was found after 22 September 2024.
- **December 2027:** did another excursion train run Leoben - Trofaiach? One did on 17 May 2025. A second year would make it a route.
- **December 2027:** do trains run Mittersill - Hollersbach again, or is there a date for them? Works start in 2027. The rest to Krimml is due in 2030 at the earliest.
- **May 2027:** does the museum railway Bad Pirawarth - Sulz-Nexing have a permit again? It last ran in 2022.
- **December 2027:** do S-Bahn trains between Eferding and Aschach an der Donau have a date? They are planned, once the line is electrified.
- **December 2027:** are diverted trains booked over the curve at Traun, or the line past Innsbruck Hbf? The timetable of 2027 has none.
