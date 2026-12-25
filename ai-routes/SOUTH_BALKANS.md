# Montenegro, Kosovo, North Macedonia and Albania

Read with `README.md` and `BRIEF.md`. EGTRE's pages on the four countries are in `data/egtre/pages/`, last edited between October and December 2026.

Made in one session, each as a whole, on 24 December 2026: 4 routes in Montenegro, 2 in Kosovo, 5 in North Macedonia, none in Albania. All were approved that day. Leftover track is in `ME.track-notes.json`, `XK.track-notes.json`, `MK.track-notes.json` and `AL.track-notes.json`.

International tourist trains sold as a whole trip (of the Orient Express kind) don't count, as everywhere.

## The timetables

None of the four has a feed. `data/gtfs/me`, `xk` and `mk` were typed in on 24 December 2026, for `lab todo` and the train counts only. `al` has no trains. The number of trains and the days are right, but **many times at the stations on the way are made up**: don't quote them.

- **Montenegro:** the infrastructure manager ŽICG publishes the table as a PDF (https://www.zicg.me), valid from 13 December 2026 to 11 June 2027. The trains to Serbia are from https://vozovi.rs. The summer day train Beograd - Bar is entered as it ran in 2026.
- **Kosovo:** https://www.trainkos.com/orari.
- **North Macedonia:** https://mzt.mk/poagane-od-skopje/ (the operator) and the PDFs on https://mzi.mk/en/timetable/ (the infrastructure manager, with the city trains), valid to 11 December 2027.
- **Albania:** https://hekurudha.al. All its timetables were marked as under maintenance.
- **The timetable app of Srbija Voz** forbids scraping and use by AI: don't use it. The news on srbijavoz.rs and vozovi.rs are fine. This matters for Serbia as well.

## Where lines are split

- **Podgorica**: the lines to Nikšić and Bijelo Polje each have their own track for the first 3 km, so no junction. `lab check` lists the pair.
- **Fushë Kosovë**: only two routes meet there, as the line to Han i Elezit has a note alone. The split stays, in case a line there reopens (decided on 24 December 2026).
- **Skopje**: trains to Kumanovo leave to the north and those to Veles to the south. The freight lines past Trubarevo link the two, and have a note.
- **Veles**: the lines to Gevgelija and Bitola part 0.5 km south of the station and have a track each from there.
- **Bitola**: only two routes meet there, as one train a day at most goes on to Žabeni. It is unsure whether it really does, so the route is open and its user note says so (decided on 24 December 2026).

## Open ends

The next line of that country starts at the same point.

| End     | Point                 | The line that ends there |
| ------- | --------------------- | ------------------------ |
| Vrbnica | 19.7811979,43.1550635 | from Bijelo Polje        |

Vrbnica is the Serbian border station. One train a day from Beograd has terminated there since 13 December 2026. The trains over the border don't stop at it.

## Albania

No passenger train ran in 2026. **Albania gets routes only once trains are known to run again** (decided on 24 December 2026), so there are no inactive routes and none under repair, whatever `BRIEF.md` says of lines closed in 2025 or later. Everything has a note. The ends for later:

| Line                 | From                  | To                    | Last trains                                                    |
| -------------------- | --------------------- | --------------------- | -------------------------------------------------------------- |
| Durrës Plazh - Peqin | 19.49238,41.30952     | 19.7490133,41.0478537 | 9 November 2025. OSM marks the track to Kavajë as disused      |
| Peqin - Elbasan      | 19.7490133,41.0478537 | 20.0746255,41.1046637 | February 2025                                                  |
| Shkodër - Gjorm      | 19.5278005,42.061189  | 19.7010175,41.6171514 | 10 June 2025, for pilgrims: Special, A few times a year        |
| Tiranë - Durrës      |                       |                       | By February 2022. Under construction in OSM, so not on the map |

## No routes for

- **Podgorica - Tuzi - Shkodër**: freight alone, by treaty.
- **Fushë Kosovë - Han i Elezit**: no trains since March 2020, and their return after the works keeps slipping (decided on 24 December 2026).
- **Fushë Kosovë - Mitrovicë, Kosovska Mitrovica Sever - Lešak, Klinë - Prizren**: no trains for years, and no return found.
- **Skopje - Kičevo, Veles - Kočani, Kumanovo - Tabanovce, Kumanovo - Beljakovce**: no trains, and every return announced so far did not come.
- **The borders** at Blace, Gevgelija, Kremenica and Tabanovce: no passenger trains.
- No heritage, museum or excursion trains were found in the four countries, in EGTRE, the atlas, web searches or OSM.

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note:

- **March 2027:** do trains for pilgrims run Shkodër - Gjorm on Tuesdays, from the middle of the month? https://hekurudha.al has the timetable.
- **July 2027:** have the works ended at Fushë Kosovë - Han i Elezit, and do trains run there again, or over the border to Skopje? Then it gets a route. The same for Fushë Kosovë - Mitrovicë.
- **December 2027:** do trains run in Albania: Tiranë - Durrës and the airport (expected in late 2027 or early 2028), Durrës - Peqin - Elbasan?
- **December 2027:** do trains run again to Kičevo, Kočani, Tabanovce or Beljakovce, or city trains to Volkovo or Miladinovci?
