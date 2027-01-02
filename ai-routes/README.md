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
| `GERMANY.md`                        | Its 22 parts, its timetable, what to look out for, and the same for each part   |
| `DENMARK.md`                        | Its timetable, where lines are split, open ends, what to look at again          |
| `SWEDEN.md`                         | Its 3 parts, its timetable, what to look out for, and the same for each part    |
| `NORWAY.md`                         | Its timetable, where lines are split, what to look at again                     |
| `FINLAND.md`                        | Its timetable, its excursion lines, what to look at again                       |
| `LUXEMBOURG.md`                     | Its timetable, the closures of 2027, where lines are split, open ends           |
| `BELGIUM.md`                        | Its 2 parts, its timetable, the closures of 2027, where lines are split         |
| `NETHERLANDS.md`                    | Its 2 parts, its timetable, the works of 2027, where lines are split            |
| `SWITZERLAND.md`                    | Its 4 parts, its timetable, the closures of 2027, where lines are split         |
| `ITALY.md`                          | Its 8 parts, its timetable, the closures of 2027, where lines are split         |
| `FRANCE.md`                         | Its 8 parts, its timetable, the closures of 2027, where lines are split         |
| `REST_OF_EUROPE.md`                 | The plan for the 12 countries after Sweden: 40 parts, in order, with their size |
| `TIMETABLE_IDEA.md`                 | An idea for later, nothing to do with making routes                             |
| `LINE_NUMBERS_IDEA.md`              | Another: the numbers of passenger lines (RB56, Ex1) on routes                   |
| `LINE_NAMES_IDEA.md`                | Another: the names of railway lines (Lahntalbahn) on routes                     |
| `DIVERSIONS_IDEA.md`                | Another: routes for lines that only diverted trains use                         |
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

**Parts may wait unapproved** (decided on 26 December 2026). Carry on with the next part without waiting for the approval or for answers, and join it to the ends of the unapproved routes. If the admin later moves such an end, move the unapproved routes that meet there too. An approved route may be moved as well, but never stays approved: make it an entry again (`is_valid=false, error_message='AI entry'`), then `lab move` it, and tell the admin which routes to approve again (decided on 28 December 2026). Before `npm run pullMapData`, tell the admin which parts still wait: it recalculates only approved routes, and one whose track changed in the meantime may need a re-pick.

**A part, from start to finish.** "Let's continue with Germany" means one part, the next one in the country's file (or in `REST_OF_EUROPE.md` for a country not begun), done like this (as parts 16 to 22 of Germany were, on 28 December 2026):

1. Read `BRIEF.md`, `NOTES_STYLE.md` and `DECIDING_USAGE.md` in full, and in the country's file what stands before the first part, then the sections of the parts that touch this one, above all "Left for the next parts" and "Open ends".
2. `lab init` for the part, then every step of section 8 of `BRIEF.md`, in its order. Join the open ends that other parts left. A line that leaves the part goes on to its first proper split. Export now and then, not only at the end.
3. Settle every finding of the checks before the report. What was left standing "on purpose" is worth a second look: in Germany some of it broke a rule.
4. Write the part's section in the country's file, like those before it, with its open ends and which part each is for. Take the ends that were joined out of the other parts' tables. Then the row in "Status", "Next steps", and the questions under "Your call".
5. `lab export`, and leave the commit to the admin.

Feedback that applies beyond one route goes into `BRIEF.md`, into the rule it changes.

## Your call

The questions only the admin can answer. "Your call?" or "what's left for me?" in a session means this list, for every part that waits, after checking it against the database. Below it, give what stayed uncertain in the unapproved routes, by part and one line each: the "Unsure" lines of their AI notes, and what the country's file says of them. Leave out what a question already covers.

- **On it:** a route or a gap where the AI had to choose and the admin may know better. What a source can settle is not a question for the admin: look it up first. One line each: the route by From - To, what was chosen, and the question.
- **Not on it:** excursion and museum lines with trains on few days, and the splits they make (decided on 28 December 2026: the admin says so when one is odd), routes that merely wait for approval (the admin sees them on the admin map; don't list them here), routes under repair (approve them as such), and anything settled.
- The AI adds to it as it enters routes, and deletes a line once it is answered or its route is approved. Most answers settle one case and make no rule: one goes into `BRIEF.md` only where the admin says that it applies elsewhere.

**Open now:**

Nothing.

## Tools

`tools/lab` without arguments lists its commands. `lab init <CC> ai-routes/data/gtfs/<name>` prepares a country (its timetable and track). For one region of it, add the name of its border in `data/areas/`: `lab init PL ai-routes/data/gtfs/pl PL-20` (Podlaskie). `lab todo` lists what is still uncovered, `lab explain notes.json` writes a whole list of track notes at once (one alone takes as long as fifty), `lab check` what breaks the rules on splits and ends, `lab rechecks` what to look at again and when, and `lab osm` what to correct in OSM for the routes marked as OSM errors: the way, what happened to it, the tags to set and a link to the editor. It reads OSM only. The admin checks each correction and saves it, as OSM lets no AI edit it.

For choosing where routes end at a station (`tracks.mts`, all read-only). A place is a station's name or lon,lat:

- `lab tracks <place> [m]`: the tracks straight across, with the exact point on each and the routes that use it.
- `lab switches lon,lat [m]`: where tracks part, for a [junction].
- `lab meet "A;B;C"`: the point where the ways from A and from B to C come together.
- `lab best "<place>;id;id"`: tries two routes on every track there, those with the fewest crossings first.
- `lab draw out.png "<place>;<half width km>;id,id"`: a picture of the tracks with those routes in colour, a panel for each place given. Give the file's full path, outside the repo.

`hourly.mjs` counts trains an hour, `feedDates.mjs` tells trains from buses by date, `searchItaly.mjs` looks up Italian trains, `pdftext.mjs` reads PDFs, `atlasPage.ps1` turns pages of the atlas into images (Windows only), `checkNotes.mjs` checks the notes' wording, `approvalTest.mts` finds the entries that the approval would refuse, `linkGaps.mts` the timetabled links without a route or a note, `onePoint.mts` the junctions whose ends could share one point, `diversions.mts` the trains that leave their usual way on a few days, and the track without a route that they may use, `mergeFeeds.mjs` makes one timetable of trains out of several zips, `czechFeed.mjs` makes Czechia's, `germanFeed.mjs` Germany's, `romanianDays.mjs` corrects the days of Romania's, `bulgarianFeed.mts` makes Bulgaria's, `norwegianFeed.mjs` tells the buses from the trains in Norway's, `italianFeed.mjs` makes Italy's out of five, `frenchFeed.mjs` tells the buses from the trains in France's, `shortTrips.mjs` shortens the trip ids of a feed, so that no file passes GitHub's 100 MB, `inTreno.py` reads the tables of Trenitalia's timetable book (needs PyMuPDF), `southItaly.py` those of the posters of the south's small railways, and `inTreno.mts` adds the trains of both to Italy's, with `inTrenoStations.json` for the stations spelt differently. `appendFeed.mjs` adds another feed to one made already, or with `--routes=` only some of its lines.

| Timetable             | Where from                                                                                                                                                                                                                                                                                                              |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estonia, `elron`      | https://eu-gtfs.remix.com/elron.zip                                                                                                                                                                                                                                                                                     |
| Latvia, `vivi`        | https://vivi.lv/uploads/GTFS.zip                                                                                                                                                                                                                                                                                        |
| Lithuania, `ltglink`  | https://jbb.ghsq.de/gtfs/lt-ltglink.gtfs.zip (community feed of LTG Link, to 18 February 2027)                                                                                                                                                                                                                          |
| Poland, `pl`          | https://mkuran.pl/gtfs/polish_trains.zip (PKP PLK, every operator, the next 30 days only, so nothing seasonal). Leave out `shapes.txt` and the vehicle files. Routes ending in `_BUS` are replacement buses                                                                                                             |
| Slovakia, `sk`        | https://data.slovensko.sk/download?id=65f12583-ddfc-4363-a82f-371cf62dd4ec (ŽSR, every operator, the whole timetable year). Linked from https://zsr.sk/sluzby-verejnosti/pre-cestujucich/fgtfs-info. The old address on zsr.sk, `gtfs.zip`, gives a web page                                                            |
| Austria, `at`         | https://data.mobilitaetsverbuende.at (needs the admin's login). See `AUSTRIA.md`                                                                                                                                                                                                                                        |
| Slovenia, `si`        | https://gitlab.com/api/v4/projects/derp-si%2Fgtfs-generators/packages/generic/IJPP/latest/ijpp_intl_gtfs.zip (the national feed, trains and buses: take the trains with `mergeFeeds.mjs`). See `SLOVENIA.md`                                                                                                            |
| Croatia, `hr`         | https://www.hzpp.hr/GTFS_files.zip (HŽPP, the whole timetable year, no international trains). To be credited, see `CROATIA.md`                                                                                                                                                                                          |
| Bosnia, `ba`          | No feed: typed in from ŽFBH's table and EGTRE. The times of ŽRS are made up. See `BOSNIA.md`                                                                                                                                                                                                                            |
| Montenegro, `me`      | No feed: typed in from ŽICG's PDF. See `SOUTH_BALKANS.md`, also for the next three                                                                                                                                                                                                                                      |
| Kosovo, `xk`          | No feed: typed in from Trainkos's site                                                                                                                                                                                                                                                                                  |
| N. Macedonia, `mk`    | No feed: typed in from the sites of ŽRSM                                                                                                                                                                                                                                                                                |
| Albania, `al`         | No trains, so an empty timetable                                                                                                                                                                                                                                                                                        |
| Greece, `gr`          | No feed: typed in from Hellenic Train's tables. See `GREECE.md`                                                                                                                                                                                                                                                         |
| Serbia, `rs`          | No feed: made from the PDFs of Srbijavoz, with BG Voz from vozovi.rs. See `SERBIA.md`                                                                                                                                                                                                                                   |
| Czechia, `cz`         | https://motis.obehy.cz/get-feeds/cz-czptt-gtfs.zip (Oběhy, from the national timetable, the whole year, CC0), then `czechFeed.mjs`. See `CZECHIA.md`                                                                                                                                                                    |
| Hungary, `hu`         | https://nap.mavcsoport.hu/mav/download.php?file=gtfsMavMenetrend.zip (MÁV, GYSEV within Hungary and HÉV). Needs the admin's personal key, at most 10 downloads an hour. Not to be republished or passed on. See `HUNGARY.md`                                                                                            |
| Romania, `ro`         | https://jbb.ghsq.de/gtfs/ro-railway.gtfs.zip (CFR Călători and the private operators, from data.gov.ro). See `ROMANIA.md`                                                                                                                                                                                               |
| Bulgaria, `bg`        | https://jbb.ghsq.de/gtfs/bg-bdz.gtfs.zip (BDZ, the whole year) and https://gtfs.livetransport.eu/gtfs/bdz.zip (all operators, a month), then `bulgarianFeed.mts`. See `BULGARIA.md`                                                                                                                                     |
| Moldova, `md`         | No feed: read from e-orar.md. See `MOLDOVA.md`                                                                                                                                                                                                                                                                          |
| Germany, `de`         | https://www.opendata-oepnv.de, "Deutschlandweite Sollfahrplandaten (GTFS)" of DELFI (needs the admin's login, CC BY 4.0), then `germanFeed.mjs`. Every operator, but only some three months ahead. See `GERMANY.md`                                                                                                     |
| Denmark, `dk`         | https://www.rejseplanen.info/labs/GTFS.zip (Rejseplanen, every operator, some three months ahead, trains and buses: take the trains with `mergeFeeds.mjs`). To be credited. See `DENMARK.md`                                                                                                                            |
| Sweden, `se`          | https://files.mobilitydatabase.org/mdb-2661/latest.zip (public copy of Trafiklab's GTFS Sverige 2, CC0; the original needs a key), then `mergeFeeds.mjs`. Only some operators have the summer. See `SWEDEN.md`                                                                                                          |
| Norway, `no`          | https://storage.googleapis.com/marduk-production/outbound/gtfs/rb_norway-aggregated-gtfs-basic.zip (Entur, every operator, to April or May), then `mergeFeeds.mjs` and `norwegianFeed.mjs`. See `NORWAY.md`                                                                                                             |
| Finland, `fi`         | https://rata.digitraffic.fi/api/v1/trains/gtfs-passenger.zip (Fintraffic, every operator, to December), then `mergeFeeds.mjs`. See `FINLAND.md`                                                                                                                                                                         |
| Luxembourg, `lu`      | https://data.public.lu/fr/datasets/horaires-et-arrets-des-transport-publics-gtfs/ (every operator, some six months ahead, CC BY), then `mergeFeeds.mjs`. See `LUXEMBOURG.md`                                                                                                                                            |
| Belgium, `be`         | https://data.gtfs.be/sncb/gtfs/be-sncb-gtfs.zip (public copy of SNCB's open data, some nine months ahead, without Eurostar, ICE and Eurocity Direct), then `mergeFeeds.mjs`. To be credited. See `BELGIUM.md`                                                                                                           |
| Netherlands, `nl`     | https://gtfs.ovapi.nl/nl/gtfs-nl.zip (OVapi, every operator, the whole timetable year; one download a day at most, with a User-Agent), then `mergeFeeds.mjs`. See `NETHERLANDS.md`                                                                                                                                      |
| Switzerland, `ch`     | https://data.opentransportdata.swiss/en/dataset/timetable-2027-gtfs2020/permalink (every operator, the whole timetable year), then `mergeFeeds.mjs` with two routes named. See `SWITZERLAND.md`                                                                                                                         |
| Portugal, `cp`        | https://publico.cp.pt/gtfs/gtfs.zip (replacement buses are listed as trains)                                                                                                                                                                                                                                            |
| Italy, `it`           | Trenitalia's, Trenord's, Südtirol's and Trentino Trasporti's feeds and Austria's, put together by `italianFeed.mjs`, then the trains of Tper and of the south's small railways out of PDFs (`inTreno.py`, `southItaly.py`, `inTreno.mts`), and EAV's and Italo's feeds (`appendFeed.mjs`). See `ITALY.md` for the order |
| France, `fr`          | SNCF's, Eurostar's and Trenitalia France's feeds (ODbL for SNCF, to be credited, to 30 June 2027), put together by `mergeFeeds.mjs` with three routes named, then `frenchFeed.mjs`, and Transilien's, Transdev's, Renfe's and Corsica's (`appendFeed.mjs`, `shortTrips.mjs`). See `FRANCE.md`                           |
| Great Britain, `psul` | https://www.branchline.uk/PSULintro.php: PDF of unusual passenger services, for personal use. Facts and a link only                                                                                                                                                                                                     |

## Status

| Country      | Routes                                                                                               |                                                         |
| ------------ | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Estonia      | 14 with Lugaži - Valga                                                                               | Done, all approved                                      |
| Latvia       | 25 with the 2 from Lithuania                                                                         | Done, all approved                                      |
| Lithuania    | 31 with the 2 made with Latvia                                                                       | Done, all approved. Trakiszki - Mockava is in `PL.json` |
| Poland       | 833, 11 in `DE.json`, 7 in `CZ.json`, 3 in `SK.json`, 17 with incomplete track                       | Done, all approved. See `POLAND.md`                     |
| Slovakia     | 146, 4 in `CZ.json`, 2 in `AT.json`, 1 in `HU.json`                                                  | Done, all approved. See `SLOVAKIA.md`                   |
| Austria      | East: 135, 1 in `CZ.json`, 2 in `HU.json`, 3 with incomplete track                                   | East done, all approved. See `AUSTRIA.md`               |
|              | South: 82, 1 in `IT.json`                                                                            | South done, all approved                                |
|              | West: 84, 6 in `DE.json`, 2 in `CH.json`, 1 in `IT.json`, 1 in `CZ.json`                             | West done, all approved                                 |
| Slovenia     | 50, 2 in `IT.json`, 1 in `HR.json`                                                                   | Done, all approved. See `SLOVENIA.md`                   |
| Croatia      | 68, 1 in `HU.json`                                                                                   | Done, all approved. See `CROATIA.md`                    |
| Bosnia       | 10                                                                                                   | Done, all approved. See `BOSNIA.md`                     |
| Montenegro   | 4                                                                                                    | Done, all approved. See `SOUTH_BALKANS.md`              |
| Kosovo       | 2                                                                                                    | Done, all approved                                      |
| N. Macedonia | 5                                                                                                    | Done, all approved                                      |
| Albania      | None until trains run again                                                                          | Done, notes only                                        |
| Greece       | 22, 1 of them inactive, 1 with incomplete track                                                      | Done, all approved. See `GREECE.md`                     |
| Serbia       | 47, 1 in `HU.json`, 1 of them inactive                                                               | Done, all approved. See `SERBIA.md`                     |
| Czechia      | Zlínský kraj: 27, Moravskoslezský kraj: 58, 3 of them inactive, Olomoucký kraj: 38                   | Done, all approved. See `CZECHIA.md`                    |
|              | Jihomoravský kraj: 50                                                                                | Done, all approved                                      |
|              | Kraj Vysočina: 21                                                                                    | Done, all approved                                      |
|              | Pardubický kraj: 30                                                                                  | Done, all approved                                      |
|              | Královéhradecký kraj: 42                                                                             | Done, all approved                                      |
|              | Liberecký kraj: 32                                                                                   | Done, all approved                                      |
|              | Ústecký kraj: 88, 4 of them inactive                                                                 | Done, all approved                                      |
|              | Karlovarský kraj: 38, 5 of them in `DE.json`                                                         | Done, all approved                                      |
|              | Středočeský kraj, the west: 34                                                                       | Done, all approved                                      |
|              | Praha: 45                                                                                            | Done, all approved                                      |
|              | Středočeský kraj, the east and south: 48, 1 of them inactive                                         | Done, all approved                                      |
|              | Plzeňský kraj: 33, 1 of them in `DE.json`                                                            | Done, all approved                                      |
|              | Jihočeský kraj: 36                                                                                   | Done, all approved                                      |
| Hungary      | West: 97, and Sopron - Harka [junction] made with Austria                                            | West done, all approved. See `HUNGARY.md`               |
|              | Middle: 83                                                                                           | Done, all approved                                      |
|              | East: 77                                                                                             | Done, all approved                                      |
| Romania      | West: 87, 3 of them inactive                                                                         | West done, all approved. See `ROMANIA.md`               |
|              | East: 63                                                                                             | Done, all approved                                      |
|              | South: 77, 5 of them inactive, 1 of them in `BG.json`                                                | Done, all approved                                      |
| Moldova      | 1                                                                                                    | Done, all approved. See `MOLDOVA.md`                    |
| Bulgaria     | 76                                                                                                   | Done, all approved. See `BULGARIA.md`                   |
| Germany      | Sachsen, east: 75                                                                                    | East done, all approved. See `GERMANY.md`               |
|              | Sachsen, west: 98, 1 of them inactive                                                                | Done, all approved                                      |
|              | Brandenburg: 112, 7 of them inactive, 1 with incomplete track                                        | Done, all approved                                      |
|              | Berlin: 104                                                                                          | Done, all approved                                      |
|              | Mecklenburg-Vorpommern: 73                                                                           | Done, all approved                                      |
|              | Sachsen-Anhalt: 83, 1 of them inactive                                                               | Done, all approved                                      |
|              | Thüringen: 80                                                                                        | Done, all approved                                      |
|              | Bayern, north: 142, 1 of them inactive                                                               | Done, all approved                                      |
|              | Bayern, south-east: 121                                                                              | Done, all approved                                      |
|              | Bayern, south-west: 35                                                                               | Done, all approved                                      |
|              | Baden-Württemberg, south: 115, 5 with incomplete track, 8 in `CH` and `FR.json`                      | Done, all approved                                      |
|              | Baden-Württemberg, north: 140                                                                        | Done, all approved                                      |
|              | Rheinland-Pfalz and Saarland: 143, 2 of them inactive, 5 in `FR` and `LU.json`                       | Done, all approved                                      |
|              | Hessen, south: 115, 2 of them inactive                                                               | Done, all approved                                      |
|              | Hessen, north: 43                                                                                    | Done, all approved                                      |
|              | Nordrhein-Westfalen, Arnsberg: 99, 4 of them inactive                                                | Done, all approved                                      |
|              | Nordrhein-Westfalen, Köln: 67, 3 in `BE` and `NL.json`                                               | Done, all approved                                      |
|              | Nordrhein-Westfalen, Düsseldorf: 70, 2 of them inactive, 2 in `NL.json`                              | Done, all approved                                      |
|              | Nordrhein-Westfalen, Münster and Detmold: 72, 1 in `NL.json`                                         | Done, all approved                                      |
|              | Niedersachsen, west, with Bremen: 91, 3 in `NL.json`                                                 | Done, all approved                                      |
|              | Niedersachsen, east: 91, 2 of them inactive                                                          | Done, all approved                                      |
|              | Schleswig-Holstein and Hamburg: 76, 1 with incomplete track, 2 in `DK.json`                          | Done, all approved                                      |
| Denmark      | 110, and 2 made with Germany                                                                         | Done, all approved. See `DENMARK.md`                    |
| Sweden       | South: 79                                                                                            | Done, all approved. See `SWEDEN.md`                     |
|              | Middle: 101, 1 with incomplete track, 2 in `NO.json`                                                 | Done, all approved                                      |
|              | North: 95, 5 of them inactive, 2 in `NO.json`                                                        | Done, all approved                                      |
| Norway       | 70, and 4 made with Sweden                                                                           | Done, all approved. See `NORWAY.md`                     |
| Finland      | 95                                                                                                   | Done, all approved. See `FINLAND.md`                    |
| Luxembourg   | 31, of them 3 in `BE.json` and 4 in `FR.json`, and 1 made with Germany                               | Done, all approved. See `LUXEMBOURG.md`                 |
| Belgium      | East: 129, 1 of them inactive                                                                        | Done, all approved. See `BELGIUM.md`                    |
|              | West: 131, of them 4 in `FR.json` and 1 in `NL.json`                                                 | Done, all approved                                      |
| Netherlands  | East: 92                                                                                             | Done, all approved. See `NETHERLANDS.md`                |
|              | West: 73, 1 of them inactive, 1 with incomplete track                                                | Done, all approved                                      |
| Switzerland  | North: 127, 4 of them inactive, 1 of them in `FR.json`                                               | Done, all approved. See `SWITZERLAND.md`                |
|              | East: 102                                                                                            | Done, all approved                                      |
|              | Middle: 127, of them 3 in `FR.json`, 3 with incomplete track                                         | Done, all approved                                      |
|              | South-west: 94, of them 3 in `FR.json` and 3 in `IT.json`                                            | Done, all approved                                      |
| Italy        | North-east: 85, 2 of them inactive                                                                   | Done, all approved. See `ITALY.md`                      |
|              | Lombardia: 148, 4 of them inactive, 1 with an OSM error                                              | Done, all approved                                      |
|              | North-west: 111, 2 of them inactive, 1 with an OSM error                                             | Done, all approved                                      |
|              | Emilia-Romagna and Marche: 64, 7 of them inactive, 1 with incomplete track                           | Done, all approved                                      |
|              | Toscana and Umbria: 94                                                                               | Done, all approved                                      |
|              | Lazio, Abruzzo and Molise: 68, 2 of them inactive, 1 with an OSM error                               | Done, all approved                                      |
|              | Campania, Basilicata and Puglia: 128, 13 of them inactive                                            | Done, all approved                                      |
|              | Calabria, Sicilia and Sardegna: 79, 4 of them inactive, 3 with incomplete track, 1 with an OSM error | Done, all approved                                      |
| France       | Grand Est: 118, 1 of them inactive                                                                   | Done, all approved. See `FRANCE.md`                     |
|              | Hauts-de-France: 112, 1 of them inactive, 1 in `GB.json`                                             | Done, all approved                                      |
|              | Île-de-France: 146                                                                                   | Done, all approved                                      |
|              | Bourgogne-Franche-Comté and Centre-Val de Loire: 126, 2 of them inactive                             | Done, all approved                                      |
|              | Auvergne-Rhône-Alpes: 123                                                                            | Done, all approved                                      |
|              | Provence-Alpes-Côte d'Azur, Occitanie, Corse: 98, 1 of them inactive, 1 in `ES.json`                 | Done, all approved                                      |
|              | Nouvelle-Aquitaine: 88, 2 in `ES.json`                                                               | Done, all approved                                      |
|              | Normandie, Bretagne, Pays de la Loire: 88, 2 of them inactive                                        | Done, all approved                                      |

## Next steps

1. **AI:** Germany, Denmark, Sweden, Norway, Finland, Luxembourg, Belgium, the Netherlands, Switzerland and Italy's north-east, Lombardia, north-west, Emilia-Romagna and Marche, Toscana and Umbria, Lazio, Abruzzo and Molise, Campania, Basilicata and Puglia, and Calabria, Sicilia and Sardegna are done, all of it approved. With them Italy is complete. France's Grand Est, Hauts-de-France, Île-de-France, Bourgogne-Franche-Comté with Centre-Val de Loire and Auvergne-Rhône-Alpes are done and approved as well. So are Provence-Alpes-Côte d'Azur, Occitanie and Corse, and Nouvelle-Aquitaine. Part 8, Normandie, Bretagne and Pays de la Loire (`FR-west`), is done and approved as well, and with it France is complete, see `FRANCE.md`. Next is Spain, see `REST_OF_EUROPE.md`.
   - **Ends that are not straight across from each other** are moved before a part is approved, as the admin wants them so. In Germany one is left: Lauchringen (12 m along the track, to Weizen; under repair, so `lab move` refuses it: put it right at the re-pick in December 2027). At Goldshöfe, Hanau Hbf and Kassel-Wilhelmshöhe the tracks aren't parallel, and the ends lie straight across from the main track. Where the platforms or levels themselves are apart, as at Berlin Südkreuz, they stay.
   - **Main lines that didn't run through a split on one point**, found over all of Europe by the high-speed list of `lab check` and moved with the admin's yes on 2 January 2027. They went back to the approval, at Sorigny, Rœux, Messy, Rollenberg, Niederfüllbach, Doberlug-Kirchhain, Großbeeren, Köln-Müngersdorf/Technologiepark and Lambach Markt. What `lab check --all` still lists was looked at and stays: the line that is joined is as busy or busier, or the lines have platform tracks of their own (Les Angles [west junction], Coubert, Böhla, Leipzig Messe, Lehrte, Zeppelinheim, Mannheim Hauptbahnhof and St. Valentin). At Casalnuovo [east junction] the end was moved as well, and then put back on the map at the approval.
2. **AI:** the rechecks. `lab rechecks` lists them by month, from the "Recheck:" lines of the AI notes, and the first are due in January 2027. Look at the timetable changes in June and December as well. Track that has only a note is in the country's file, and for Lithuania here: whether trains came back to Panevėžys - Rokiškis (December 2027).
3. **When Europe is done**, in this order. The accounts on the server other than the admin's are not kept (decided on 22 December 2026).
   1. Check all approved routes against `BRIEF.md` as it stands by then, before anything is deployed (the admin's idea, 28 December 2026). The rules grew along the way, so the early countries were made by fewer of them. `lab check --all` and `auditRoutes` measure a part of it, and `onePoint.mts`, new on 2 January 2027, has run over France alone. What `lab check --all` lists under "Share track into a station from the same side" was gone through for all countries on 30 December 2026: some 80 of 220 pairs got a track each, and 6 of the 19 that start on one track but share less than 100 m, and the others have no better one or share on purpose (Berlin Hbf, Dortmund-Dorstfeld). Go through the others once more: until 1 January 2027 `lab best` missed a free track that joins the line only more than 4 km out (Dulcino). The rest is reading: whether the same case was decided the same way everywhere (excursion lines, S-Bahn tracks, main stations, diversions), types, tags and notes, and the seams between parts and countries. **The ends are to be checked again too** (the admin's wish, 1 January 2027), with the three lists that `lab check` got that day. Everything made until then was put right the same day: 552 routes moved by 10 m at most and kept their approval, as the admin wanted, and 35 routes at 12 junctions were moved further, onto the switch, and approved again. What was left on purpose: stations on two levels (København Syd, Berlin Ostkreuz), head stations and lines that end at a buffer stop (Martigny, Le Locle, Fidenza), tracks that spread around a platform (Apples, Hønefoss, Stará Paka), and two junctions where a path that ends on the switch comes out with a false reversal, as the other track is too near: Kartuzy [junction] (45 m before the switch) and Snyten [junction] (one end 12 m from the others). With `--all` the check was stopped unfinished after some five minutes, at its list of splits for nothing, which is slow over all routes: run it in the background, or speed that list up first. The check only reads and gives the admin a list: approved routes are the admin's to change. Best after the ideas under "Maybe later" that add or change routes (`DIVERSIONS_IDEA.md`), so that it covers them too.
   2. Deploy this branch (see below), and back up the server (`npm run backupRouteData`).
   3. The admin logs their rides again on the new routes, on the main account in the local database. The old log is in `railmap_prod`.
   4. Put the local routes and rides on the server (import to be written; it replaces what is there), and all of `admin_notes`: the AI's track notes (type `UsageAI`) and the admin's own, replacing the ones on the server, so that those deleted here are gone there too.
   5. Drop the tools' tables (`explained`, `scope`, `lab_sync`, `lab_unfound`, `tt_*`), which lets the pull commands run again.

## The rest of Europe

40 parts in 12 countries, planned on 29 December 2026: `REST_OF_EUROPE.md` has them in order, with their size. The admin's order is Norway, Finland, Luxembourg, Belgium, Netherlands, Switzerland, then Italy, France, Spain, Portugal, and last the United Kingdom and Ireland.

## Maybe later

- **Logging a ride by finding the train** in the timetables, by its departure time: `TIMETABLE_IDEA.md`. Its first step, an archive of the feeds, is worth deciding early, as past timetables can't be fetched later.
- **Line numbers on routes** (RB56, Ex1), made from the timetables: `LINE_NUMBERS_IDEA.md`. Best done once Europe's routes are finished.
- **Names of railway lines** (Lahntalbahn), in an optional field, on every route whose line has one. Now only some notes give them, most of all in Hessen: `LINE_NAMES_IDEA.md`.
- **Routes for lines that only diverted trains use**, however rarely, so that people can mark them. Now they get notes unless dates are known. The admin wants it, once Europe is mapped: `DIVERSIONS_IDEA.md`.
- **Curves that regular trains use, but that have only a note**, as their platforms belong to a station where other routes end. A ride over one can't be marked as such. The admin finds it ugly, and may look at such curves again (30 December 2026). The first on the list: the Hemboog at Amsterdam Sloterdijk, with some 75 trains a day between Zaandam and Schiphol. The rule behind it is "A station inside a triangle" in `BRIEF.md` (Ludwigshafen (Rhein) Hauptbahnhof).

## Before this branch is deployed

- `npx tsx src/scripts/addRouteAdminColumns.ts` on the server **before** the deploy, which fails without it. Locally too, followed by `npm run applyVectorTiles`, or the normal local app won't work on this branch.
- `npx tsx src/scripts/addNewCountries.ts` on the server after it (ticks Ireland, Moldova and Portugal for people who had every country ticked).
- Then delete both scripts.
