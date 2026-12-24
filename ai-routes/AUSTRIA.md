# Austria

Read with `README.md` and `BRIEF.md`. EGTRE's three pages on Austria are in `data/egtre/pages/`.

Made in three parts (decided on 24 December 2026), in this order. None is begun.

| Part  | Bundesländer                                | Prepare it with                                      |
| ----- | ------------------------------------------- | ---------------------------------------------------- |
| East  | Wien, Niederösterreich, Burgenland          | `lab init AT ai-routes/data/gtfs/at AT-east`         |
| South | Steiermark, Kärnten                         | the same with `AT-south`, after adding its timetable |
| West  | Oberösterreich, Salzburg, Tirol, Vorarlberg | the same with `AT-west`, after adding its timetables |

Kittsee - Bratislava-Petržalka and Marchegg - Devínska Nová Ves are made, with Slovakia. The points where they end are in `SLOVAKIA.md`.

## Tram-trains

The Badner Bahn (Wien Oper - Baden Josefsplatz), the Stubaitalbahn (Innsbruck) and the Traunseetram (Gmunden) get a route only where they have left the city's tram tracks, with the tag "Tram-train" (decided on 24 December 2026).

## The timetable

- It covers the whole year, 13 December 2026 to 11 December 2027. The zips come from https://data.mobilitaetsverbuende.at (the admin's login), one for the big railways and one for each Verkehrsverbund, mostly of buses. `mergeFeeds.mjs` makes the trains of several into `data/gtfs/at/`, which now holds the east:

  `node ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/at --rail=at:vor:1515: <…_gtfs_evu_2027.zip> <…_gtfs_vor_2027.zip>`

- **evu**, "Fahrplandaten Eisenbahn": ÖBB, Westbahn, Raaberbahn, City Airport Train and Montafonerbahn. The portal names the museum lines of ÖGEG too, but this zip has none.
- **vor**, "Verkehrsverbund Ost-Region": Mariazellerbahn, Citybahn Waidhofen, Wachaubahn, Reblaus Express, Alt-Nagelberg - Heidenreichstein, and the Badner Bahn, which counts as a tram there: hence `--rail`.
- **Not in them**, so look them up: the other lines of the Waldviertelbahn, the Schneebergbahn, and the museum and tourist railways.
- **For the south:** "Verkehrsverbund Steiermark" and "Verkehrsverbund Kärntner Linien", still to be downloaded by the admin.
- **For the west:** "Oberösterreichischer Verkehrsverbund" (`…_gtfs_ooevv_2027.zip`) is on the admin's computer. "Salzburger Verkehrsverbund", "Verkehrsverbund Tirol" and "Verkehrsverbund Vorarlberg" are still to be downloaded.
