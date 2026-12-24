# Austria

Read with `README.md` and `BRIEF.md`. EGTRE's three pages on Austria are in `data/egtre/pages/`.

Made in three parts (decided on 24 December 2026), in this order. The east and the south were entered and approved that day. The west is next, and is prepared, with no routes yet. Leftover track is in `AT.track-notes.json`.

| Part  | Bundesländer                                | Prepare it with                                      |
| ----- | ------------------------------------------- | ---------------------------------------------------- |
| East  | Wien, Niederösterreich, Burgenland          | `lab init AT ai-routes/data/gtfs/at AT-east`         |
| South | Steiermark, Kärnten                         | the same with `AT-south`                             |
| West  | Oberösterreich, Salzburg, Tirol, Vorarlberg | the same with `AT-west`                              |

Kittsee - Bratislava-Petržalka and Marchegg - Devínska Nová Ves were made with Slovakia. The points where they end are in `SLOVAKIA.md`.

**Left for the west, though in Niederösterreich:** St. Valentin - Ernsthofen - Steyr, Ennsdorf - Enns and the curves there. `lab todo` for the east lists only these.

**Left for the west, though in Steiermark and Kärnten:** Selzthal [junction] - Ardning - Spital am Pyhrn (- Linz) and Sillian - San Candido. The Taurachbahn, in Salzburg, was made with the south. `lab todo` for the south lists the first, and beside it only links whose missing part is in the west or in Slovenia.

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
- **`lab check` still lists** as split for nothing: Frauental-Bad Gams [junction], Groß St. Florian, Mixnitz-Bärenschützklamm, Werndorf and Werndorf [junction] (what branches off is inactive), Kastenreith (the line to Steyr isn't made yet), and Rosenbach and Thörl-Maglern (borders).
- **OSM's preserved and narrow-gauge track** was read from `data/extracts/europe/austria.rail.pbf` with osmium, as Overpass refused.
- The atlas (maps 63 and 65) was gone through. It shows a freight line to Gleinstätten that has no track in our map.

**Lines leaving a station in the same direction start on different tracks** wherever it has them (`BRIEF.md`, section 3). This was missed at several stations in the east, and the checks don't list it: `add` and `move` only warn.

## The west, prepared on 24 December 2026

No route of it is entered yet. `lab init` has been run for it on the computer that made the south, so the lab there holds the west's trains and track until the next `init` or map import. On another computer, run it again (three minutes).

- **`init` found no path, or a long way round, for some timetabled links.** Look at the track in OSM there first, as it may be broken by works or missing: Micheldorf in OÖ - Klaus an der Pyhrnbahn and Hinterstoder - Roßleithen (Pyhrnbahn), Linz Untergaumberg - Leonding Lokalbahn, both sides of Eferding, Neumarkt-Kallham - Kledt, Gmunden, Zell am See - Schüttdorf Tischlerhäusl (Pinzgauer Lokalbahn), and Innsbruck Stubaitalbahnhof - Sonnenburgerhof. The other links in Innsbruck are on tram tracks, which get no route.
- **Closures:** go through ÖBB's list (see "The timetable") for the west before entering.
- **To Germany, Switzerland, Liechtenstein and Italy:** no routes are made there yet, so the lines across those borders are made with the west, except Tarvisio Boscoverde - Thörl-Maglern, which is done.

## Open ends

Where the next part or country goes on. The next line starts at the same point.

| End                 | Point                 | The line that ends there                                                     |
| ------------------- | --------------------- | ---------------------------------------------------------------------------- |
| Ennsdorf            | 14.49618,48.21644     | from St. Valentin and from St. Pantaleon Pyburg                              |
| St. Valentin        | 14.52203,48.17892     | from St. Johann-Weistrach                                                    |
| Kastenreith         | 14.63799,47.85083     | from Waidhofen an der Ybbs                                                   |
| Břeclav             | 16.89323,48.75399     | from Bernhardsthal                                                           |
| Šatov               | 16.02600,48.78087     | from Unterretzbach                                                           |
| České Velenice      | 14.95757,48.76936     | from Gmünd NÖ                                                                |
| Hegyeshalom         | 17.14677,47.91325     | from Nickelsdorf                                                             |
| Sopron              | 16.58691,47.67766     | from Baumgarten-Schattendorf                                                 |
| Sopron              | 16.58686,47.67763     | from Loipersbach-Schattendorf and Deutschkreutz                              |
| Fertőszentmiklós    | 16.85998,47.59985     | from Pamhagen                                                                |
| Szentgotthárd       | 16.26345,46.95738     | from Mogersdorf                                                              |
| Schwarzach-St. Veit | 13.1545942,47.318525  | from Lendorf                                                                 |
| Bischofshofen       | 13.220015,47.417905   | from Stainach-Irdning                                                        |
| Attnang-Puchheim    | 13.7209075,48.0126016 | from Stainach-Irdning                                                        |
| Selzthal [junction] | 14.3307885,47.566534  | from Selzthal, and on to Weißenbach-St. Gallen. The line to Linz starts here |
| Sillian             | 12.4250378,46.7455841 | from Lendorf                                                                 |
| Tarvisio Boscoverde | 13.6071757,46.5063495 | from Thörl-Maglern                                                           |
| Jesenice            | 14.0547711,46.4360166 | from Rosenbach                                                               |
| Šentilj             | 15.6569293,46.675102  | from Spielfeld-Straß                                                         |
| Holmec              | 14.8413751,46.5663639 | from Bleiburg                                                                |

- **Sopron - Deutschkreutz** is one route. It has to be split at Harka once the Hungarian line to Szombathely is made.
- St. Nikola-Struden and Mariazell are ends of lines. The museum tramway at Mariazell gets no route (decided on 24 December 2026).

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note:

- **July 2027:** does the Wachaubahn run to Weitenegg? It is to start on 3 July 2027.
- **July 2027:** do excursion trains run Perchtoldsdorf - Waldmühle again, once the bridges are repaired?
- **December 2027:** did an excursion train run Tamsweg - St. Andrä-Andlwirt? None was found after 22 September 2024.
- **December 2027:** did another excursion train run Leoben - Trofaiach? One did on 17 May 2025. A second year would make it a route.
- **May 2027:** does the museum railway Bad Pirawarth - Sulz-Nexing have a permit again? It last ran in 2022.
