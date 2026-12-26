# Routes made by AI

The AI rebuilds Europe's routes from scratch, country by country. The admin approves every route, one by one, on the admin map. Japan stays as it is.

**Start here in a new session:** read this file and `BRIEF.md`, then the file of the country being worked on, and carry on with "Next steps" below.

## What is here

| File                                | What it is                                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------- |
| `BRIEF.md`                          | The rules, by the question they answer, and the procedure                       |
| `NOTES_STYLE.md`                    | How the user note and the AI note are written                                   |
| `DECIDING_USAGE.md`                 | How to find out what really runs, and which timetable searches may be used      |
| `POLAND.md`                         | Its voivodeships, what to look at again                                         |
| `SLOVAKIA.md`                       | Its timetable, open ends at the borders, what to look at again                  |
| `AUSTRIA.md`                        | Its three parts, its timetable, open ends, what to look at again                |
| `SLOVENIA.md`                       | Its timetable, open ends at the borders, what to look at again                  |
| `CROATIA.md`                        | Its timetable, where lines are split, open ends, what to look at again          |
| `BOSNIA.md`                         | Its timetable, where lines are split, open ends, what to look at again          |
| `SOUTH_BALKANS.md`                  | Montenegro, Kosovo, North Macedonia, Albania: the same                          |
| `GREECE.md`                         | Its timetable, where lines are split, what to look at again                     |
| `SERBIA.md`                         | Its timetable, where lines are split, open ends, what to look at again          |
| `CZECHIA.md`                        | Its kraje, its timetable, and for each kraj where lines are split and open ends |
| `HUNGARY.md`                        | Its three parts, its timetable, open ends, what to look at again                |
| `ROMANIA.md`                        | Its three parts, its timetable, what to look at again                           |
| `BULGARIA.md`                       | Its timetable, where lines are split, what to look at again                     |
| `MOLDOVA.md`                        | Where its trains are read from, decisions, what to look at again                |
| `TIMETABLE_IDEA.md`                 | An idea for later, nothing to do with making routes                             |
| `data/routes/<CC>.json`             | Every route of a country, one a line, with its notes and whether it is approved |
| `data/routes/<CC>.track-notes.json` | Track that got no route, and why                                                |
| `data/routes/admin-notes.json`      | The admin's own notes on the map: Usage, internal, Works and Todo               |
| `data/egtre/`, `data/gtfs/`         | The EGTRE wiki export, and the timetables                                       |
| `data/areas/<area>.geojson`         | Borders of regions, for a country done in parts (OSM, from Nominatim)           |
| `data/atlas/era.pdf`                | European Railway Atlas, M. G. Ball, October 2023                                |
| `tools/`                            | See below                                                                       |

`data/` is a repo of its own, the private [railway-logbook-data](https://github.com/timichal/railway-logbook-data), cloned here and ignored by this one: this repo is public, and EGTRE, the atlas and the timetables are other people's text and data.

All work happens in the normal local database. Nothing goes to the server until the end. The admin's own notes are edited here too, not on the live site: what is changed there in the meantime is replaced. `railmap_prod` beside it is a full copy of the database as it was before, old routes and rides included. **Never look at it while making routes**: regions without old routes have nothing to lean on. It is for checks during the approval, and only once the admin says so.

**`pullRouteData`, `pullAllData` and `restoreRouteData` refuse to run on this database**, as they would replace the AI's work. It is told by the table `lab_sync`, which only `tools/lab` makes. The guard is on this branch alone: on `main` they still replace everything, so export before switching.

**New map data:** `npm run pullMapData` brings the server's processed track and stations, keeps the local routes and recalculates the approved ones. Then run `lab init` again for the country being worked on, as its track list is made from the map, and try the routes under repair again.

## Setting up a computer

1. The app itself as in the root `CLAUDE.md`, with `.env`, `docker-compose up -d`, and the server's data (`npm run pullAllData`, which works until step 3 is done). Then `npx tsx src/scripts/importCountryBoundaries.ts`: without OSM's borders, `lab load` puts routes that end at a border into the wrong country's file.
2. `git clone git@github.com:timichal/railway-logbook-data.git ai-routes/data`
3. `ai-routes/tools/setup.sh`, once: keeps a copy as `railmap_prod`, then removes Europe's old routes with their rides and every account but the admin's, and loads `data/routes/`. Japan stays.

To renew EGTRE or the timetables, and then commit in `ai-routes/data`:

- **EGTRE** (`data/egtre/`): the admin exports the pages with the wiki's own Special:Export and puts the XML there, then `node ai-routes/tools/splitEgtre.mjs` writes `data/egtre/pages/`. Never fetch the site.
- **Timetables** (`data/gtfs/<name>/`, unzipped), see the list below.

## Day to day

1. `git pull` and `git -C ai-routes/data pull`, then `ai-routes/tools/lab load`. It replaces the routes and the admin's own notes, so a note deleted on the other computer goes here too. It refuses if the database holds changes that were never exported. It lists the routes whose track this computer's map doesn't have ("track changed"): bring new map data, or re-pick them. Until then an export leaves what their files say of the track as it was.
2. `npm run dev`. The AI adds routes, the admin approves them on http://localhost:3000/admin.
3. `ai-routes/tools/lab export`, then commit and push in `ai-routes/data` (and here, where the tools or these documents changed). **What isn't exported and pushed stays on that computer.** It refuses if the files changed since the last export or load.

Work on one computer at a time: a load replaces what is in the database. It also refuses once rides are logged on Europe's routes, as it would delete them, so the log comes last.

## Reviewing

An AI route is invalid with the reason "AI entry" and grey on the admin map. The "To approve" filter of the routes list shows them all. Clicking it opens the review panel. **Approve** saves the edits and makes it valid.

- The **AI note** says why the route is entered as it is, with its sources. It is for reading only: what the admin wants to note goes on the map, as an admin note.
- A route whose track is missing in OSM is entered as under repair with incomplete track, on a line drawn across the gap: under repair to be found for the recheck, incomplete so that users don't see it. One whose trains run as usual is an **OSM error** instead, shown to users as any other route (decided on 24 December 2026). The "OSM error" filter of the routes list is what to correct in OSM: the AI note names the way. Once OSM has the track and the map data is new, re-pick the route, which clears the mark.

Track that got no route has a pale blue note on the admin map, "Usage (AI)", saying why. Hover to read it, right-click for its sources. They are read-only as well, and "AI Notes" in the map's layers hides them.

Feedback that applies beyond one route goes into `BRIEF.md`, into the rule it changes.

## Your call

The questions only the admin can answer. "Your call?" or "what's left for me?" in a session means this list: answer with it alone, after checking it against the database.

- **On it:** a route or a gap where the AI had to choose and the admin may know better. What a source can settle is not a question for the admin: look it up first. One line each: the route by From - To, what was chosen, and the question.
- **Not on it:** routes that merely wait for approval (the admin sees them on the admin map; don't list them here), routes under repair (approve them as such), and anything settled.
- The AI adds to it as it enters routes, and deletes a line once it is answered or its route is approved. An answer that applies elsewhere goes into `BRIEF.md`.

**Open now:** nothing.

## Tools

`tools/lab` without arguments lists its commands. `lab init <CC> ai-routes/data/gtfs/<name>` prepares a country (its timetable and track). For one region of it, add the name of its border in `data/areas/`: `lab init PL ai-routes/data/gtfs/pl PL-20` (Podlaskie). `lab todo` lists what is still uncovered, `lab check` what breaks the rules on splits and ends, `lab rechecks` what to look at again and when, and `lab osm` what to correct in OSM for the routes marked as OSM errors: the way, what happened to it, the tags to set and a link to the editor. It reads OSM only. The admin checks each correction and saves it, as OSM lets no AI edit it.

For choosing where routes end at a station (`tracks.mts`, all read-only). A place is a station's name or lon,lat:

- `lab tracks <place> [m]`: the tracks straight across, with the exact point on each and the routes that use it.
- `lab switches lon,lat [m]`: where tracks part, for a [junction].
- `lab meet "A;B;C"`: the point where the ways from A and from B to C come together.
- `lab best "<place>;id;id"`: tries two routes on every track there, those with the fewest crossings first.
- `lab draw out.png "<place>;<half width km>;id,id"`: a picture of the tracks with those routes in colour, a panel for each place given. Give the file's full path, outside the repo.

`hourly.mjs` counts trains an hour, `feedDates.mjs` tells trains from buses by date, `searchItaly.mjs` looks up Italian trains, `pdftext.mjs` reads PDFs, `atlasPage.ps1` turns pages of the atlas into images (Windows only), `checkNotes.mjs` checks the notes' wording, `mergeFeeds.mjs` makes one timetable of trains out of several zips, `czechFeed.mjs` makes Czechia's, `germanFeed.mjs` Germany's, `romanianDays.mjs` corrects the days of Romania's, `bulgarianFeed.mts` makes Bulgaria's.

| Timetable             | Where from                                                                                                                                                                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Estonia, `elron`      | https://eu-gtfs.remix.com/elron.zip                                                                                                                                                                                                                          |
| Latvia, `vivi`        | https://vivi.lv/uploads/GTFS.zip                                                                                                                                                                                                                             |
| Lithuania, `ltglink`  | https://jbb.ghsq.de/gtfs/lt-ltglink.gtfs.zip (community feed of LTG Link, to 18 February 2027)                                                                                                                                                               |
| Poland, `pl`          | https://mkuran.pl/gtfs/polish_trains.zip (PKP PLK, every operator, the next 30 days only, so nothing seasonal). Leave out `shapes.txt` and the vehicle files. Routes ending in `_BUS` are replacement buses                                                  |
| Slovakia, `sk`        | https://data.slovensko.sk/download?id=65f12583-ddfc-4363-a82f-371cf62dd4ec (ŽSR, every operator, the whole timetable year). Linked from https://zsr.sk/sluzby-verejnosti/pre-cestujucich/fgtfs-info. The old address on zsr.sk, `gtfs.zip`, gives a web page |
| Austria, `at`         | https://data.mobilitaetsverbuende.at (needs the admin's login). See `AUSTRIA.md`                                                                                                                                                                             |
| Slovenia, `si`        | https://gitlab.com/api/v4/projects/derp-si%2Fgtfs-generators/packages/generic/IJPP/latest/ijpp_intl_gtfs.zip (the national feed, trains and buses: take the trains with `mergeFeeds.mjs`). See `SLOVENIA.md`                                                 |
| Croatia, `hr`         | https://www.hzpp.hr/GTFS_files.zip (HŽPP, the whole timetable year, no international trains). To be credited, see `CROATIA.md`                                                                                                                               |
| Bosnia, `ba`          | No feed: typed in from ŽFBH's table and EGTRE. The times of ŽRS are made up. See `BOSNIA.md`                                                                                                                                                                 |
| Montenegro, `me`      | No feed: typed in from ŽICG's PDF. See `SOUTH_BALKANS.md`, also for the next three                                                                                                                                                                           |
| Kosovo, `xk`          | No feed: typed in from Trainkos's site                                                                                                                                                                                                                       |
| N. Macedonia, `mk`    | No feed: typed in from the sites of ŽRSM                                                                                                                                                                                                                     |
| Albania, `al`         | No trains, so an empty timetable                                                                                                                                                                                                                             |
| Greece, `gr`          | No feed: typed in from Hellenic Train's tables. See `GREECE.md`                                                                                                                                                                                              |
| Serbia, `rs`          | No feed: made from the PDFs of Srbijavoz, with BG Voz from vozovi.rs. See `SERBIA.md`                                                                                                                                                                        |
| Czechia, `cz`         | https://motis.obehy.cz/get-feeds/cz-czptt-gtfs.zip (Oběhy, from the national timetable, the whole year, CC0), then `czechFeed.mjs`. See `CZECHIA.md`                                                                                                         |
| Hungary, `hu`         | https://nap.mavcsoport.hu/mav/download.php?file=gtfsMavMenetrend.zip (MÁV, GYSEV within Hungary and HÉV). Needs the admin's personal key, at most 10 downloads an hour. Not to be republished or passed on. See `HUNGARY.md`                                 |
| Romania, `ro`         | https://jbb.ghsq.de/gtfs/ro-railway.gtfs.zip (CFR Călători and the private operators, from data.gov.ro). See `ROMANIA.md`                                                                                                                                    |
| Bulgaria, `bg`        | https://jbb.ghsq.de/gtfs/bg-bdz.gtfs.zip (BDZ, the whole year) and https://gtfs.livetransport.eu/gtfs/bdz.zip (all operators, a month), then `bulgarianFeed.mts`. See `BULGARIA.md`                                                                          |
| Moldova, `md`         | No feed: read from e-orar.md. See `MOLDOVA.md`                                                                                                                                                                                                               |
| Germany, `de`         | https://www.opendata-oepnv.de, "Deutschlandweite Sollfahrplandaten (GTFS)" of DELFI (needs the admin's login, CC BY 4.0), then `germanFeed.mjs`. Every operator, but only some three months ahead. See "Germany" below                                       |
| Portugal, `cp`        | https://publico.cp.pt/gtfs/gtfs.zip (replacement buses are listed as trains)                                                                                                                                                                                 |
| Italy, `it2`          | https://github.com/deryclem/trenitalia-gtfs (Trenitalia only, no excursions)                                                                                                                                                                                 |
| Great Britain, `psul` | https://www.branchline.uk/PSULintro.php: PDF of unusual passenger services, for personal use. Facts and a link only                                                                                                                                          |

## Status

| Country      | Routes                                                                             |                                                         |
| ------------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Estonia      | 14 with Lugaži - Valga                                                             | Done, all approved                                      |
| Latvia       | 25 with the 2 from Lithuania                                                       | Done, all approved                                      |
| Lithuania    | 31 with the 2 made with Latvia                                                     | Done, all approved. Trakiszki - Mockava is in `PL.json` |
| Poland       | 823, 11 in `DE.json`, 7 in `CZ.json`, 3 in `SK.json`, 17 with incomplete track     | Done, all approved. See `POLAND.md`                     |
| Slovakia     | 146, 4 in `CZ.json`, 2 in `AT.json`, 1 in `HU.json`                                | Done, all approved. See `SLOVAKIA.md`                   |
| Austria      | East: 135, 1 in `CZ.json`, 2 in `HU.json`, 3 with incomplete track                 | East done, all approved. See `AUSTRIA.md`               |
|              | South: 82, 1 in `IT.json`                                                          | South done, all approved                                |
|              | West: 84, 6 in `DE.json`, 2 in `CH.json`, 1 in `IT.json`, 1 in `CZ.json`           | West done, all approved                                 |
| Slovenia     | 50, 2 in `IT.json`, 1 in `HR.json`                                                 | Done, all approved. See `SLOVENIA.md`                   |
| Croatia      | 68, 1 in `HU.json`                                                                 | Done, all approved. See `CROATIA.md`                    |
| Bosnia       | 10                                                                                 | Done, all approved. See `BOSNIA.md`                     |
| Montenegro   | 4                                                                                  | Done, all approved. See `SOUTH_BALKANS.md`              |
| Kosovo       | 2                                                                                  | Done, all approved                                      |
| N. Macedonia | 5                                                                                  | Done, all approved                                      |
| Albania      | None until trains run again                                                        | Done, notes only                                        |
| Greece       | 22, 1 of them inactive, 1 with incomplete track                                    | Done, all approved. See `GREECE.md`                     |
| Serbia       | 47, 1 in `HU.json`, 1 of them inactive                                             | Done, all approved. See `SERBIA.md`                     |
| Czechia      | Zlínský kraj: 27, Moravskoslezský kraj: 58, 3 of them inactive, Olomoucký kraj: 38 | Done, all approved. See `CZECHIA.md`                    |
|              | Jihomoravský kraj: 50                                                              | Done, all approved                                      |
|              | Kraj Vysočina: 21                                                                  | Done, all approved                                      |
|              | Pardubický kraj: 30                                                                | Done, all approved                                      |
|              | Královéhradecký kraj: 42                                                           | Done, all approved                                      |
|              | Liberecký kraj: 32                                                                 | Done, all approved                                      |
|              | Ústecký kraj: 86, 2 of them inactive                                               | Done, all approved                                      |
|              | Karlovarský kraj: 38, 5 of them in `DE.json`                                       | Done, all approved                                      |
|              | Středočeský kraj, the west: 34                                                     | Done, all approved                                      |
|              | Praha: 45                                                                          | Done, all approved                                      |
|              | Středočeský kraj, the east and south: 48, 1 of them inactive                       | Done, all approved                                      |
|              | Plzeňský kraj: 33, 1 of them in `DE.json`                                          | Done, all approved                                      |
|              | Jihočeský kraj: 36                                                                 | Done, all approved                                      |
| Hungary      | West: 97, and Sopron - Harka [junction] made with Austria                          | West done, all approved. See `HUNGARY.md`               |
|              | Middle: 83                                                                         | Done, all approved                                      |
|              | East: 77                                                                           | Done, all approved                                      |
| Romania      | West: 87, 3 of them inactive                                                       | West done, all approved. See `ROMANIA.md`               |
|              | East: 63                                                                           | Done, all approved                                      |
|              | South: 77, 5 of them inactive, 1 of them in `BG.json`                              | Done, all approved                                      |
| Moldova      | 1                                                                                  | Done, all approved. See `MOLDOVA.md`                    |
| Bulgaria     | 76                                                                                 | Done, all approved. See `BULGARIA.md`                   |

## Next steps

1. **AI:** Germany by parts (see "Germany" below), then the next countries, outwards from the finished ones, so that the map grows in one piece. Regions that had old routes come first, the others after them. Portugal comes about last and starts from scratch: the first try at it was thrown away (decided on 23 December 2026). Big countries go by region (decided on 22 December 2026).
2. **AI:** the rechecks. `lab rechecks` lists them by month, from the "Recheck:" lines of the AI notes, and the first are due in January 2027. Look at the timetable changes in June and December as well. Track that has only a note is in the country's file, and for Lithuania here: whether trains came back to Panevėžys - Rokiškis (December 2027).
3. **When Europe is done**, in this order. The accounts on the server other than the admin's are not kept (decided on 22 December 2026).
   1. Deploy this branch (see below), and back up the server (`npm run backupRouteData`).
   2. The admin logs their rides again on the new routes, on the main account in the local database. The old log is in `railmap_prod`.
   3. Put the local routes and rides on the server (import to be written; it replaces what is there), and all of `admin_notes`: the AI's track notes (type `UsageAI`) and the admin's own, replacing the ones on the server, so that those deleted here are gone there too.
   4. Drop the tools' tables (`explained`, `scope`, `lab_sync`, `lab_unfound`, `tt_*`), which lets the pull commands run again.

### Germany

The plan, proposed by the AI on 26 December 2026. Once work starts, it moves to `GERMANY.md`.

**Size:** 1,935 old routes, three times Czechia's. The finished big countries came out at 1.0 to 1.3 times their old number, so expect 2,000 to 2,500. The numbers below are the old routes that start in each part, counted in `railmap_prod` for this plan alone: they show how much work a part is, never what to enter.

**22 parts, in this order**, each touching a finished one. A Land with over about 130 routes is cut along its Regierungsbezirke, or its Landkreise where it has none.

|     | Part                                                                 | Old routes |
| --- | -------------------------------------------------------------------- | ---------- |
| 1   | Sachsen, east: Dresden, Meißen, Sächsische Schweiz, Bautzen, Görlitz | 70         |
| 2   | Sachsen, west: Leipzig, Chemnitz, Zwickau, Erzgebirge, Vogtland      | 80         |
| 3   | Brandenburg                                                          | 115        |
| 4   | Berlin                                                               | 69         |
| 5   | Mecklenburg-Vorpommern                                               | 70         |
| 6   | Sachsen-Anhalt                                                       | 83         |
| 7   | Thüringen                                                            | 66         |
| 8   | Bayern, north: Franken, Oberpfalz                                    | 117        |
| 9   | Bayern, south-east: Oberbayern with München, Niederbayern            | 106        |
| 10  | Bayern, south-west: Schwaben                                         | 41         |
| 11  | Baden-Württemberg, south: Freiburg, Tübingen                         | 108        |
| 12  | Baden-Württemberg, north: Stuttgart, Karlsruhe                       | 130        |
| 13  | Rheinland-Pfalz and Saarland                                         | 126        |
| 14  | Hessen, south: Darmstadt with Frankfurt                              | 89         |
| 15  | Hessen, north: Gießen, Kassel                                        | 50         |
| 16  | Nordrhein-Westfalen: Arnsberg                                        | 108        |
| 17  | Nordrhein-Westfalen: Köln                                            | 66         |
| 18  | Nordrhein-Westfalen: Düsseldorf                                      | 96         |
| 19  | Nordrhein-Westfalen: Münster, Detmold                                | 85         |
| 20  | Niedersachsen, west, with Bremen: up to about 9.5° E                 | 80         |
| 21  | Niedersachsen, east: Hannover, Braunschweig, Göttingen, Lüneburg     | 110        |
| 22  | Schleswig-Holstein and Hamburg                                       | 78         |

- **Berlin and Brandenburg are one area** (`lab init` once), entered in two parts like Praha and Středočeský kraj, as so many lines cross between them.
- **The Ruhr** lies in Arnsberg, Düsseldorf and Münster. Those parts follow each other closely, each leaving a table of open ends for the next.
- **Nordrhein-Westfalen takes longest for its size:** it had 71 of Germany's 165 old heritage and special routes.

**Before the first part:**

1. **AI:** the borders of the parts into `data/areas/` (Nominatim has the Länder and Regierungsbezirke), and `GERMANY.md`.
2. **AI:** EGTRE's four general pages on Germany, once for the whole country. The pages of the Länder come with their parts.
3. **Admin:** the question below.

**The timetable** is in `data/gtfs/de/`, made on 26 December 2026 from DELFI's file of 19 December, which covers 5 December 2026 to 31 March 2027:

`node ai-routes/tools/germanFeed.mjs ai-routes/data/gtfs/de ai-routes/data/gtfs/<date>_fahrplaene_gesamtdeutschland_gtfs.zip`

- It takes the trains alone. Buses that some Länder file as trains are left out by their operator, and the tram-trains of Saarbrücken and Nordhausen, filed as trams, are taken in. Those of Karlsruhe, Kassel and Chemnitz count as trains there.
- Many trains are in DELFI's file twice, as two Länder deliver them (nearly all of ODEG's around Berlin). The tool leaves one out. Trains that divide on the way (München's S1, the RB20 at Stolberg) count twice where their parts run together.
- `lab init` hasn't been tried on it yet.
- Some museum and tourist railways are in it (Molli, Mainschleifenbahn, Kasbachtalbahn), but only with their trains until March.

**No free feed of all Germany shows the summer.** So:

- Lines with trains in summer alone are missing from the feed and from `lab todo`. They come from EGTRE ("Other Sparse Services" on its main page lists many) and the operators. Look at the start of each part whether its Land or Verkehrsverbund has a feed for the whole year.
- Tags such as "Daily" rest on the winter: say so under "Unsure" where a summer difference is likely.
- **April 2027:** get DELFI's file again, make the timetable from it, and run `lab init` and `lab todo` for every finished part.

**Look out for:**

- **Long closures**, more than in any country so far: Berlin - Hannover until October 2027, much of the south of Baden-Württemberg from May to December 2027, Freilassing - Rosenheim from February to July, Quedlinburg - Stiege from April. EGTRE's general page lists them under "Temporary closures". Section 7 of `BRIEF.md` decides each, and the diversions give curves and links trains for a time.
- **Tram-trains** (Karlsruhe, Kassel, Saarbrücken, Chemnitz, Nordhausen): only where they have left the city's tram tracks, as in Austria.
- **The atlas** leaves out Germany's minor lines, so `lab leads` and `lab todo` count for more here.
- **The borders** to Poland, Czechia and Austria are made: 25 routes that start in Germany are in `DE.json`, and others in the neighbours' files. Start from their ends.

**The question for the admin, before Berlin:** its S-Bahn, and Hamburg's, run on tracks of their own beside other lines for many kilometres, with stations of their own. `BRIEF.md` gives tracks beside a line no second route (Gdańsk's SKM), but has the tag "S-Bahn" for an S-Bahn's own tracks beside another route (Wien). The AI proposes: routes of their own with the tag "S-Bahn" in these two cities, whose S-Bahn is a network apart, and one route for all the tracks elsewhere, unless the ways part.

## Maybe later

- **Logging a ride by finding the train** in the timetables, by its departure time: `TIMETABLE_IDEA.md`. Its first step, an archive of the feeds, is worth deciding early, as past timetables can't be fetched later.

## Before this branch is deployed

- `npx tsx src/scripts/addRouteAdminColumns.ts` on the server **before** the deploy, which fails without it. Locally too, followed by `npm run applyVectorTiles`, or the normal local app won't work on this branch.
- `npx tsx src/scripts/addNewCountries.ts` on the server after it (ticks Ireland, Moldova and Portugal for people who had every country ticked).
- Then delete both scripts.
