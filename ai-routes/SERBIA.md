# Serbia

Read with `README.md` and `BRIEF.md`. EGTRE's pages on the country are in `data/egtre/pages/`, last edited in December 2026.

Made in one session, as a whole, on 24 and 25 December 2026: 48 routes, 1 of them inactive (Kelebia - Subotica, in `HU.json`, as it starts in Hungary). Leftover track is in `RS.track-notes.json`.

## The timetable

- There is no feed. `data/gtfs/rs` was made from Srbijavoz's PDFs, one for each line, linked from https://www.srbvoz.rs/red-voznje-kurir/. It has the real times and running days of every train from 13 December 2026 to 11 December 2027, 385 trains in all.
- **BG Voz** (Belgrade's suburban trains) is from https://vozovi.rs/bg-voz/red-voznje-2026-2027, as its PDFs were blank.
- **The timetable app** (webapi1.srbvoz.rs, w3.srbvoz.rs/redvoznje) refuses automated access: don't use it, in a browser either. The PDFs have the same trains, so nobody needs to download anything by hand.
- **infrazs.rs**, the infrastructure company's site, listed hundreds of shop products in its sitemap on 25 December 2026 and looks hacked. Don't link to it before checking it again.
- The table still lists the trains Zaječar - Majdanpek and Pančevo glavna - Orlovat stajalište, which are replaced by buses, and those Lapovo - Kraljevo from 7 March 2027.

## Where lines are split

- **Beograd centar [junction]**, 0.9 km south of Beograd centar: most BG Voz trains go from Rakovica straight to Karađorđev park. That side of the triangle has no platforms at Beograd centar.
- **Resnik, Pančevo glavna, Pančevo varoš, Kraljevo, Crveni Krst, Banatsko Miloševo, Golubinci**: the lines part within about 1 km. At **Sirča** they part 0.5 km on, 3 km from Kraljevo.
- **Stara Pazova**: the lines from Golubinci and Inđija run side by side for 3.4 km, each on its own two tracks. Not split, as lines are few here.
- **Subotica**: the lines to TPS Novi Sad and Senta run side by side for 3.9 km, each on its own track. Not split, as this is the way into a main station.
- **Vražogrnac [junction]**, 2 km north of the station, where the lines to Majdanpek and Prahovo pristanište share one track.
- **Senta, Bogojevo, Šabac**: trains reverse there.
- **Ćuprija**: every train uses the old line by the station, and a shorter line passes it. Without an end there, every path takes the shorter one.
- **TPS Novi Sad**: most trains from Beograd terminate there.
- **Sombor and Zaječar**: only two routes meet there, as no train runs through (as at Rijeka).
- **Štrpci**: not split. The Beograd - Bar line crosses Bosnia there, but the trains are domestic ones that run through, and no other line leaves (decided on 25 December 2026).

## Open ends

The next line of that country starts at the same point.

| End     | Point                 | The line that ends there |
| ------- | --------------------- | ------------------------ |
| Röszke  | 20.0303974,46.1926948 | from Horgoš, to Szeged   |
| Kelebia | 19.6101695,46.1947690 | from Subotica (inactive) |

`lab todo` still lists the links Röszke - Szeged, which belong to Hungary. The other links it lists are covered: they go the long way round because their search started on another track.

## No routes for

- **Beograd - Mala Krsna - Velika Plana**: 3 trains a day ran to Smederevo until December 2023. EGTRE gives 2025 for the end, but the operator's tables of June 2024 and May 2025 have no trains.
- **Vrbas - Sombor, Doljevac - Merdare, Leskovac - Preševo**: none since December 2023. **Novi Sad - Orlovat stajalište, Požarevac - Majdanpek**: none since December 2021.
- **Niš - Dimitrovgrad**: closed for works since November 2023, to be done by the end of 2027, which the admin doubts (a note only; decided on 25 December 2026). Niš stays an end, as most trains start or terminate there.
- **The borders** at Tovarnik, Erdut, Jimbolia, Stamora Moravița, Kalotina, Jarinje and Tabanovce.
- **The curve at Šabac**, until the stop Šabac trijangla opens, and the curve at Požega, for diverted trains only.
- No heritage railway or excursion trains but the Šarganska osmica were found, in EGTRE, the atlas and web searches. The museum train Romantika was last found in 2020. The search of OSM for museum track failed, as Overpass was overloaded, but the local map data shows none other.

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note, or none yet:

- **April 2027:** has the line from Zemun polje to the airport and the National Stadium opened? Trains are planned for March or April 2027. Then Stara Pazova - Beograd centar is split at Zemun polje.
- **May 2027:** do tourist trains run from Mokra Gora to Višegrad?
- **June 2027:** has the stop Šabac trijangla opened? Then the curve gets a route, and the two lines to Šabac are split at its corners.
- **December 2027:** do trains run to Dimitrovgrad, Prokuplje or Preševo, over the border at Kalotina, or at the main station Novi Sad?
