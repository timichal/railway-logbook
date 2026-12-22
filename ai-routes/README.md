# Routes made by AI

The AI rebuilds Europe's routes from scratch, country by country. The admin approves every route, one by one, on the admin map. Japan stays as it is.

**Start here in a new session:** read this file, then `BRIEF.md`, and carry on with "Next steps" below.

## What is here

|                                     |                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------- |
| `BRIEF.md`                          | How a country is done, and the rules learned from the admin's feedback          |
| `NOTES_STYLE.md`                    | How the user note and the AI note are written, the usage tags, what is hidden   |
| `DECIDING_USAGE.md`                 | How to find out what really runs, and which timetable searches may be used      |
| `data/routes/<CC>.json`             | Every route of a country, one a line, with its notes and whether it is approved |
| `data/routes/<CC>.track-notes.json` | Track that got no route, and why                                                |
| `data/routes/parked/`               | Countries set aside: neither loaded nor exported                                |
| `data/egtre/`, `data/gtfs/`         | The EGTRE wiki export, and the timetables                                       |
| `data/areas/<area>.geojson`         | Borders of regions, for a country done in parts (OSM, from Nominatim)           |
| `data/atlas/era.pdf`                | European Railway Atlas, M. G. Ball, October 2023                                |
| `tools/`                            | See below                                                                       |

`data/` is a repo of its own, the private [railway-logbook-data](https://github.com/timichal/railway-logbook-data), cloned here and ignored by this one: this repo is public, and EGTRE, the atlas and the timetables are other people's text and data.

All work happens in the normal local database. Nothing goes to the server until the end. `railmap_prod` beside it is a full copy of the database as it was before, old routes and rides included. **Never look at it while making routes**: regions without old routes have nothing to lean on. It is for checks during the approval, and only once the admin says so.

**`pullRouteData`, `pullAllData` and `restoreRouteData` refuse to run on this database**, as they would replace the AI's work. It is told by the table `lab_sync`, which only `tools/lab` makes. The guard is on this branch alone: on `main` they still replace everything, so export before switching.

**New map data:** `npm run pullMapData` brings the server's processed track and stations, keeps the local routes and recalculates the approved ones. Then run `lab init` again for the country being worked on, as its track list is made from the map, and try the routes under repair again.

## Setting up a computer

1. The app itself as in the root `CLAUDE.md`, with `.env`, `docker-compose up -d`, and the server's data (`npm run pullAllData`, which works until step 3 is done).
2. `git clone git@github.com:timichal/railway-logbook-data.git ai-routes/data`
3. `ai-routes/tools/setup.sh`, once: keeps a copy as `railmap_prod`, then removes Europe's old routes with their rides and every account but the admin's, and loads `data/routes/`. Japan stays.

To renew EGTRE or the timetables, and then commit in `ai-routes/data`:

- **EGTRE** (`data/egtre/`): the admin exports the pages with the wiki's own Special:Export and puts the XML there, then `node ai-routes/tools/splitEgtre.mjs` writes `data/egtre/pages/`. Never fetch the site.
- **Timetables** (`data/gtfs/<name>/`, unzipped), see the list below.

## Day to day

1. `git pull` and `git -C ai-routes/data pull`, then `ai-routes/tools/lab load`. It refuses if the database holds changes that were never exported.
2. `npm run dev`. The AI adds routes, the admin approves them on http://localhost:3000/admin.
3. `ai-routes/tools/lab export`, then commit and push in `ai-routes/data` (and here, where the tools or these documents changed). **What isn't exported and pushed stays on that computer.** It refuses if the files changed since the last export or load.

Work on one computer at a time: a load replaces what is in the database. It also refuses once rides are logged on Europe's routes, as it would delete them, so the log comes last.

## Reviewing

An AI route is invalid with the reason "AI entry" and grey on the admin map. The "To approve" filter of the routes list shows them all. Clicking it opens the review panel. **Approve** saves the edits and makes it valid.

- The **AI note** says why the route is entered as it is, with its sources. It is for reading only: what the admin wants to note goes on the map, as an admin note.
- A route the AI proposes to hide has "Hidden from the public map" ticked, and the button says "Approve as hidden".
- A route whose track is missing in OSM is entered as under repair and hidden, on a line drawn across the gap: under repair to be found for the recheck, hidden so that users don't see it. Once OSM has the track, re-pick it and untick Hidden.

Feedback that applies beyond one route goes into `BRIEF.md` under "Learned from the admin's feedback".

## Your call

The questions only the admin can answer. "Your call?" or "what's left for me?" in a session means this list: answer with it alone, after checking it against the database.

- **On it:** a route or a gap where the AI had to choose and the admin may know better. What a source can settle is not a question for the admin: look it up first. One line each: the route by From - To, what was chosen, and the question.
- **Not on it:** routes that merely wait for approval, routes under repair (approve them as such), and anything settled.
- The AI adds to it as it enters routes, and deletes a line once it is answered or its route is approved. An answer that applies elsewhere goes into `BRIEF.md`.

**Open now:**

- Szczecin Główny - Szczecin Regalica [north junction], and the longer way by Szczecin Wstowo: entered as separate routes, since the trains that skip Szczecin Port Centralny take the longer one, several km away. Or is it one route, like the two curves at Białystok?
- Szczecin Podjuchy - Szczecin Zdroje, and Szczecin Dąbie [north junction] - Szczecin Dąbie [east junction]: curves used by 2 pairs of holiday trains at summer weekends. Entered as Regular with "Summer weekends", like Białystok - Waliły. Or Special?

## To approve

Handed over on 22 December 2026, to go on with on another computer: 40 routes, all from Zachodniopomorskie. The "To approve" filter on http://localhost:3000/admin shows the same ones once `tools/lab load` has run. The AI takes out the approved ones, and the section once it is empty.

**With a question** (see "Your call"):

- Szczecin Główny - Szczecin Regalica [north junction]
- Szczecin Wstowo [junction] - Szczecin Główny
- Szczecin Wstowo [junction] - Szczecin Regalica [east junction]
- Szczecin Podjuchy - Szczecin Zdroje
- Szczecin Dąbie [north junction] - Szczecin Dąbie [east junction]

**Track missing in OSM**, to approve as under repair and hidden:

- Szczecin Główny - Police (trains planned from March 2027, no longer certain)
- Tantow - Szczecin Gumieńce (buses, probably until the end of 2028)

**New after the feedback on Piła Główna, Kalisz Pomorski, Złocieniec and Gryfice:**

- Ulikowo - Kalisz Pomorski
- Kalisz Pomorski - Piła Główna (now ends on track 8)
- Runowo Pomorskie - Złocieniec
- Złocieniec - Szczecinek
- Mosty [east junction] - Gryfice
- Gryfice - Kołobrzeg

**Szczecin and the border:**

- Szczecin Regalica [north junction] - Szczecin Regalica [east junction]
- Szczecin Regalica [east junction] - Szczecin Zdroje
- Szczecin Regalica [north junction] - Szczecin Podjuchy
- Szczecin Podjuchy - Kostrzyn
- Szczecin Zdroje - Szczecin Dąbie
- Szczecin Dąbie - Szczecin Dąbie [east junction]
- Szczecin Dąbie [east junction] - Stargard
- Szczecin Dąbie - Szczecin Dąbie [north junction]
- Szczecin Dąbie [north junction] - Goleniów
- Szczecin Gumieńce - Szczecin Główny
- Grambow - Szczecin Gumieńce
- Ahlbeck Grenze - Świnoujście Centrum

**Goleniów, the airport and Świnoujście:**

- Goleniów - Mosty [west junction]
- Mosty [west junction] - Mosty [east junction]
- Mosty [west junction] - Mosty [north junction]
- Mosty [north junction] - Mosty [east junction]
- Port Lotniczy Szczecin Goleniów - Mosty [north junction]
- Wysoka Kamieńska - Goleniów
- Świnoujście Port - Wysoka Kamieńska
- Kamień Pomorski - Wysoka Kamieńska

**From Stargard:**

- Stargard - Ulikowo
- Stargard - Krzyż
- Ulikowo - Runowo Pomorskie
- Runowo Pomorskie - Białogard

**Special and Heritage:**

- Trzebież Szczeciński - Police (excursions)
- Kalisz Pomorski - Złocieniec (excursions; crosses the main line at Złocieniec to reach its own track)
- Pogorzelica - Gryfice Wąskotorowe (narrow gauge)

## Tools

`tools/lab` without arguments lists its commands. `lab init <CC> ai-routes/data/gtfs/<name>` prepares a country (its timetable and track). For one region of it, add the name of its border in `data/areas/`: `lab init PL ai-routes/data/gtfs/pl PL-20` (Podlaskie). `lab todo` lists what is still uncovered.
`hourly.mjs` counts trains an hour, `feedDates.mjs` tells trains from buses by date, `searchItaly.mjs` looks up Italian trains, `pdftext.mjs` reads PDFs, `atlasPage.ps1` turns pages of the atlas into images (Windows only), `checkNotes.mjs` checks the notes' wording.

| Timetable             | Where from                                                                                                                                                                                                  |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estonia, `elron`      | https://eu-gtfs.remix.com/elron.zip                                                                                                                                                                         |
| Latvia, `vivi`        | https://vivi.lv/uploads/GTFS.zip                                                                                                                                                                            |
| Lithuania, `ltglink`  | https://jbb.ghsq.de/gtfs/lt-ltglink.gtfs.zip (community feed of LTG Link, to 18 February 2027)                                                                                                              |
| Poland, `pl`          | https://mkuran.pl/gtfs/polish_trains.zip (PKP PLK, every operator, the next 30 days only, so nothing seasonal). Leave out `shapes.txt` and the vehicle files. Routes ending in `_BUS` are replacement buses |
| Portugal, `cp`        | https://publico.cp.pt/gtfs/gtfs.zip (replacement buses are listed as trains)                                                                                                                                |
| Italy, `it2`          | https://github.com/deryclem/trenitalia-gtfs (Trenitalia only, no excursions)                                                                                                                                |
| Great Britain, `psul` | https://www.branchline.uk/PSULintro.php: PDF of unusual passenger services, for personal use. Facts and a link only                                                                                         |

## Status

| Country   | Routes                                    |                                                                                                                                                                       |
| --------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estonia   | 16 with Lugaži - Valga, 2 of them hidden  | Done, all approved                                                                                                                                                    |
| Latvia    | 25 with the 2 from Lithuania, 1 hidden    | Done, all approved                                                                                                                                                    |
| Lithuania | 32 with the 2 made with Latvia, 1 hidden  | Done, all approved. Trakiszki - Mockava is in `PL.json`                                                                                                               |
| Poland    | 161 with the 4 over the borders, 2 hidden | Podlaskie (`PL-20`), Warmińsko-mazurskie (`PL-28`), Pomorskie (`PL-22`) approved. Zachodniopomorskie (`PL-32`): 51 routes, 3 of them in `DE.json`, approval under way |
| Portugal  | 63 with Valença - Tui, parked             | Done but for the junctions below. None approved, the first approvals were a test                                                                                      |

A parked country comes back with `lab export`, moving its files from `data/routes/parked/` to `data/routes/`, then `lab load`. Check first that no file of the same name is there.

**Portugal, known so far:** its ends were set before the 90 degree rule of `BRIEF.md`, so check each station with several tracks (`move` warns). At four junctions the ends miss each other by 10 to 35 m. Points all the lines there reach without a reversal: Chelas -9.119787,38.739721 and Xabregas -9.112953,38.725633. For Sete Rios (12 to 31 m) and Poceirão (10 m) none was found within 400 m of the ends: look further out, or keep the ends side by side.

## Next steps

1. **AI:** Poland, one voivodeship at a time. Podlaskie, Warmińsko-mazurskie, Pomorskie and Zachodniopomorskie are done. The next one is not agreed yet; **Kujawsko-pomorskie** (`PL-04`) is proposed, as it borders 2 finished ones.
   - Fetch its border into `data/areas/` and renew the timetable, which covers 30 days, then `lab init PL ai-routes/data/gtfs/pl <area>`.
   - Lines crossing a border were made whole, and the next lines start at their ends. From Podlaskie: Tłuszcz, Siedlce and Ostrołęka. From Warmińsko-mazurskie: Malbork (the Elbląg line on track 2, the Iława line on track 6), Jabłonowo Pomorskie, Nasielsk and Ostrołęka. From Pomorskie: Sławno, Szczecinek, Piła Główna, Nakło nad Notecią, Wierzchucin, Laskowice Pomorskie and Grudziądz. From Zachodniopomorskie: Krzyż (the Stargard line on track 1), Kostrzyn (the Szczecin line on track 1) and Piła Główna (the Szczecinek line on track 6, the Wałcz line on track 8, both on the one track of line 405 for the last 3 km). Laskowice Pomorskie - Wierzchucin (reopened on 13 December 2026) is left for Kujawsko-pomorskie.
   - TurKol (turkol.pl) sells tickets for excursion trains over lines without other passenger trains. Look through its trips of the last years for every voivodeship. Seen on the way: Piła Główna - Mirosław Ujski on 28 April 2025, for Wielkopolskie.
   - EGTRE's three pages on Poland are in `data/egtre/pages/`.
2. **AI:** then outwards from the finished countries, so that the map grows in one piece. Regions that had old routes come first, the others after them. Big countries go by region (decided on 22 December 2026).
3. **AI:** a recheck procedure: which routes to look at again, from the "Recheck:" lines (they stay plain text in the AI note, starting with the date) and the timetable changes in June and December. The first are due in January 2027 (Jelgava and Liepāja timetable, Gulbene - Alūksne, Valčiūnai - Stasylos), February 2027 (electric trains in Estonia, Panevėžys - Anykščiai), May 2027 (Baloži, whose site was down, Ventspils, Anykščiai - Rubikiai, and in Podlaskie Waliły, Siemianówka, Topiło and Krusznik, and in Pomorskie the narrow-gauge railways and every TurKol trip), April 2027 (Szymany Lotnisko), May 2027 (Sypitki and the TurKol trips to Braniewo and Skandawa), June 2027 (Łomża, regular trains to Mrągowo, and in Pomorskie the works at Łeba and between Somonino and Rębiechowo, and the direct line at Kartuzy) August 2027 (the September excursions in Lithuania), October 2027 (the cemetery trains in Nowy Dwór Gdański) and December 2027 (Kościerzyna - Somonino and Chojnice - Kościerzyna). April 2027 also has the trains to the stadium in Gdańsk. In Zachodniopomorskie: March 2027 (whether trains Szczecin - Police have started), April 2027 (Pogorzelica - Gryfice), May 2027 (Koszalin - Rosnowo and the TurKol trips), June 2027 (Mielno, and the curves at Szczecin Podjuchy and Szczecin Dąbie) and December 2028 (Tantow - Szczecin Gumieńce).
4. **When Europe is done**, in this order. The accounts on the server other than the admin's are not kept (decided on 22 December 2026).
   1. Deploy this branch (see below), and back up the server (`npm run backupRouteData`).
   2. The admin logs their rides again on the new routes, on the main account in the local database. The old log is in `railmap_prod`.
   3. Put the local routes and rides on the server (import to be written; it replaces what is there).
   4. Drop the tools' tables (`explained`, `scope`, `lab_sync`, `tt_*`), which lets the pull commands run again.

## Maybe later

- **Unapproved AI entries through the API:** a signed-in user who logs the id of one can read its names, description and tags in the journey (not the AI note). Refusing AI entries when a ride is logged would close it.

## Before this branch is deployed

- `npx tsx src/scripts/addRouteAdminColumns.ts` on the server **before** the deploy, which fails without it. Locally too, followed by `npm run applyVectorTiles`, or the normal local app won't work on this branch.
- `npx tsx src/scripts/addNewCountries.ts` on the server after it (ticks Ireland and Portugal for people who had every country ticked).
- Then delete both scripts.
