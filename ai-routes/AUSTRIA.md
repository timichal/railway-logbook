# Austria

Read with `README.md` and `BRIEF.md`. EGTRE's three pages on Austria are in `data/egtre/pages/`.

Made in three parts (decided on 24 December 2026), in this order. The east was entered and approved that day. The south is next, and is prepared, with no routes yet. Leftover track is in `AT.track-notes.json`.

| Part  | Bundesländer                                | Prepare it with                                      |
| ----- | ------------------------------------------- | ---------------------------------------------------- |
| East  | Wien, Niederösterreich, Burgenland          | `lab init AT ai-routes/data/gtfs/at AT-east`         |
| South | Steiermark, Kärnten                         | the same with `AT-south`                             |
| West  | Oberösterreich, Salzburg, Tirol, Vorarlberg | the same with `AT-west`, after adding its timetables |

Kittsee - Bratislava-Petržalka and Marchegg - Devínska Nová Ves were made with Slovakia. The points where they end are in `SLOVAKIA.md`.

**Left for the west, though in Niederösterreich:** St. Valentin - Ernsthofen - Steyr, Ennsdorf - Enns and the curves there. `lab todo` for the east lists only these.

## Tram-trains

The Badner Bahn (Wien Oper - Baden Josefsplatz), the Stubaitalbahn (Innsbruck) and the Traunseetram (Gmunden) get a route only where they have left the city's tram tracks, with the tag "Tram-train" (decided on 24 December 2026).

## The timetable

- It covers the whole year, 13 December 2026 to 11 December 2027. The zips come from https://data.mobilitaetsverbuende.at (the admin's login), one for the big railways and one for each Verkehrsverbund, mostly of buses. `mergeFeeds.mjs` makes the trains of several into `data/gtfs/at/`, which now holds the east and the south:

  `node ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/at --rail=at:vor:1515:,at:stv:9104: <…_gtfs_evu_2027.zip> <…_gtfs_vor_2027.zip> <…_gtfs_verbundlinie_2027.zip>`

- **evu**, "Fahrplandaten Eisenbahn": ÖBB, Westbahn, Raaberbahn, City Airport Train and Montafonerbahn. The portal names the museum lines of ÖGEG too, but this zip has none.
- **vor**, "Verkehrsverbund Ost-Region": Mariazellerbahn, Citybahn Waidhofen, Wachaubahn, Reblaus Express, Alt-Nagelberg - Heidenreichstein, and the Badner Bahn, which counts as a tram there: hence `--rail`.
- **Not in them**, so look them up: the other lines of the Waldviertelbahn, the Schneebergbahn, and the museum and tourist railways.
- **verbundlinie**, "Verkehrsverbund Steiermark": Graz-Köflacher Bahn, Steiermarkbahn (Weiz, Übelbach, Bad Gleichenberg, Murtalbahn) and the museum tramway at Mariazell, which counts as a tram there. "Verkehrsverbund Kärntner Linien" has only buses, so it isn't needed.
- **For the west:** "Oberösterreichischer Verkehrsverbund" (`…_gtfs_ooevv_2027.zip`) is on the admin's computer. "Salzburger Verkehrsverbund", "Verkehrsverbund Tirol" and "Verkehrsverbund Vorarlberg" are still to be downloaded.
- **It leaves out most of ÖBB's closures**, and doesn't tell trains from replacement buses: Absdorf-Hippersdorf - Sigmundsherberg (22 March to 5 July 2027), the Kamptalbahn and Wiener Neustadt - Sopron (6 September to 11 December 2027), and others. ÖBB lists them for the whole year: https://infrastruktur.oebb.at/de/geschaeftspartner/schienennetz/snnb/snnb-2027/snnb-2027-anhaenge/uebersicht-baubedingte-einschraenkungen
- **Not in it either:** RegioJet, whose way through Wien is known only from EGTRE. The City Airport Train is a bus until the S-Bahn tunnel opens again (about November 2027).
- Don't search the timetables of ÖBB or Deutsche Bahn by program, their robots.txt bars it. noen.at refuses automated reading too.

## The south, prepared on 24 December 2026

No route of it is entered yet. `lab init` has been run for it, so the lab holds the south's trains and track until the next `init` or map import. Aspang Markt - Fehring is already made, as part of Fehring - Wiener Neustadt Hauptbahnhof.

**Closures in 2027**, from ÖBB's list, those of three weeks or more:

| Stretch                             | Closed                                             |
| ----------------------------------- | -------------------------------------------------- |
| Lieboch - Köflach                   | 7 January to 19 September 2027                     |
| Schwarzach-St. Veit - Mallnitz      | 8 February to 9 July 2027 (part of it in Salzburg) |
| Thörl-Maglern - Tarvisio Boscoverde | 26 May to 9 July 2027                              |
| Autal - Gleisdorf                   | 3 October 2027 to 9 December 2028                  |
| Bad St. Leonhard - Frantschach      | 11 May to 15 June 2027 (no timetabled trains)      |
| Weißkirchen - Taxwirt               | 21 June to 7 August 2027 (no timetabled trains)    |

**Heritage and tourist lines**, from a first search only. Confirm each on the operator's own site:

- **Feistritztalbahn:** the search had trains Birkfeld - Koglhof, and none Anger - Weiz because of works. No date for a return. The admin's note expects a partial reopening in 2027.
- **Breitenauerbahn (Mixnitz - St. Erhard):** no trains in 2026, as Mixnitz station was being rebuilt. No date for a return.
- **Erzbergbahn:** Vordernberg Markt - Präbichl only since 17 August 2026, because of the tunnel towards Erzberg. It ran on summer Sundays.
- **Stainzer Flascherlzug (Stainz - Preding-Wieselsdorf):** running again since 2 May 2026, at weekends until the end of October.
- **Gurkthalbahn:** Sundays from 5 July to 6 September in 2026, and 15 August.
- **Rosentaler Dampfzüge (Weizelsdorf - Ferlach):** weekends from July to September in 2026.
- **Murtalbahn:** daily trains, and steam trains on single days from the end of May to mid-October 2026. Closed for works in the summer of 2026. Check whether there are more in 2027.
- No dates for 2027 turned up for the Stainzer Flascherlzug, the Gurkthalbahn, the Rosentaler Dampfzüge or the Erzbergbahn.

**Still to do before entering:** OSM's list of preserved and narrow-gauge track (step 4 of the procedure), as Overpass was overloaded. Unzmarkt - Wallersbach has no path, probably where the Murtalbahn was rebuilt: check the track in OSM. The admin's own notes on the map cover Erzberg, St. Michael, Mixnitz, Birkfeld and the bypasses south of Graz.

**Lines leaving a station in the same direction start on different tracks** wherever it has them (`BRIEF.md`, section 3). This was missed at several stations in the east, and the checks don't list it: `add` and `move` only warn.

## Open ends

Where the next part or country goes on. The next line starts at the same point.

| End              | Point             | The line that ends there                        |
| ---------------- | ----------------- | ----------------------------------------------- |
| Ennsdorf         | 14.49618,48.21644 | from St. Valentin and from St. Pantaleon Pyburg |
| St. Valentin     | 14.52203,48.17892 | from St. Johann-Weistrach                       |
| Kastenreith      | 14.63799,47.85083 | from Waidhofen an der Ybbs                      |
| Bruck an der Mur | 15.27944,47.41387 | from Payerbach-Reichenau                        |
| Fehring          | 16.01312,46.94946 | from Mogersdorf and from Wiener Neustadt        |
| Břeclav          | 16.89323,48.75399 | from Bernhardsthal                              |
| Šatov            | 16.02600,48.78087 | from Unterretzbach                              |
| České Velenice   | 14.95757,48.76936 | from Gmünd NÖ                                   |
| Hegyeshalom      | 17.14677,47.91325 | from Nickelsdorf                                |
| Sopron           | 16.58691,47.67766 | from Baumgarten-Schattendorf                    |
| Sopron           | 16.58686,47.67763 | from Loipersbach-Schattendorf and Deutschkreutz |
| Fertőszentmiklós | 16.85998,47.59985 | from Pamhagen                                   |
| Szentgotthárd    | 16.26345,46.95738 | from Mogersdorf                                 |

- **Sopron - Deutschkreutz** is one route. It has to be split at Harka once the Hungarian line to Szombathely is made.
- St. Nikola-Struden and Mariazell are ends of lines. The museum tramway at Mariazell belongs to the south.

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note:

- **July 2027:** does the Wachaubahn run to Weitenegg? It is to start on 3 July 2027.
- **July 2027:** do excursion trains run Perchtoldsdorf - Waldmühle again, once the bridges are repaired?
- **May 2027:** does the museum railway Bad Pirawarth - Sulz-Nexing have a permit again? It last ran in 2022.
