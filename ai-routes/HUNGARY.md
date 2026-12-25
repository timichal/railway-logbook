# Hungary

Read with `README.md` and `BRIEF.md`. EGTRE's three pages on Hungary are in `data/egtre/pages/`.

Made in two parts (decided on 24 December 2026), in this order. Leftover track is in `HU.track-notes.json`.

| Part | Counties                                                                                                         | Prepare it with                              |
| ---- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| West | Győr-Moson-Sopron, Komárom-Esztergom, Vas, Veszprém, Fejér, Zala, Somogy, Tolna, Baranya (approved 25 December 2026) | `lab init HU ai-routes/data/gtfs/hu HU-west` |
| East | the rest, with Budapest and all of Pest county. It can be cut again at the Tisza                                 | an area for it is still to be made           |

The lines across the borders to Slovakia, Austria, Slovenia, Croatia and Serbia were made with those countries.

## The timetable

- `gtfsMavMenetrend.zip` holds MÁV, GYSEV within Hungary, the HÉV and the Gyermekvasút. The admin downloads it with a personal key. It is not to be republished or passed on. `mergeFeeds.mjs` makes the trains into `data/gtfs/hu/`, for the whole country:

  `node ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/hu --rail=V3714_403,V3833_403 ai-routes/data/gtfs/gtfsMavMenetrend.zip`

  The two in `--rail` are the tram-train Szeged - Hódmezővásárhely, which counts as a tram there. Replacement buses have a type of their own (700) and are left out.
- **It covers 21 December 2026 to 23 June 2027.** Only 19 and 20 June show the summer timetable, and 21 to 23 June are empty. MÁV's seasons: winter to 25 April and from 20 September, spring and autumn 26 April to 18 June and 30 August to 19 September, summer 19 June to 29 August 2027.
- **Not in it:** the forest and museum railways but the Balatonfenyves one, and most closures. MÁV lists those of the next weeks at https://www.mavcsoport.hu/mav-szemelyszallitas/belfoldi-utazas/vaganyzar. The one between Balatonfüred and Szabadbattyán (1 February to 25 April, 4 October to 11 December 2027) is known from the press only.
- GYSEV's works between Sopron and Szombathely are to end in late 2027, without dates for closures.
- **Refuse automated reading:** veol.hu, kisalfold.hu and kimittud.hu. Search results give the gist of their articles.

## The west, entered on 25 December 2026

- **Ercsi [junction] - Százhalombatta** is there twice, as the new line passes Ercsi: "Stopping trains" by Ercsi, "Fast trains" past it. They run side by side for the last 3.3 km, but each has two tracks of its own to the station, without a switch between them, so there is no split at Dunai Finomító (decided on 25 December 2026).
- **Harka [junction]** is where the line to Szombathely leaves the one to Deutschkreutz. Sopron - Deutschkreutz, made with Austria, was split there (the admin's yes, 25 December 2026).
- **Dunaújváros and Pécs** split their lines because every train ends or reverses there.
- **Balatonkeresztúr [junction] and Zirc** split theirs for lines with excursion trains alone, to Böhönye and Dudarbánya.
- **No split** at Győr-Gyárváros, Kaposszentjakab, Kaposvár and Zalaegerszeg: each line has its own track into the main station.
- **`lab check` still lists** as split for nothing: the borders (Bajánsenye, Magyarbóly, Rajka, Szentgotthárd), Dunaújváros, Pécs, and Esztergom-Kertváros until the east is made. Side by side: Kaposvár - Dombóvár alsó with Kaposvár - Siófok, and the narrow-gauge line at Lenti with the main one.
- **Drávafok - Sellye - Vajszló** has only a note, though excursion trains ran there in 2023 and 2026: it is shut to all trains since autumn 2026 for new sleepers, with no date for the reopening (decided on 25 December 2026).
- The atlas (maps 96 and 97) was gone through, and OSM's preserved and narrow-gauge track.

## Open ends

Where the east goes on. The next line starts at the same point.

| End                   | Point               | The line that ends there                           |
| --------------------- | ------------------- | -------------------------------------------------- |
| Tatabánya             | 18.392978,47.585481 | from Almásfüzitő (from Oroszlány 18.392934,47.585461) |
| Tárnok                | 18.873504,47.365314 | from Székesfehérvár                                |
| Százhalombatta        | 18.898850,47.322522 | from Ercsi [junction], past Ercsi (by Ercsi 18.898925,47.322531) |
| Esztergom-Kertváros   | 18.717639,47.742993 | from Almásfüzitő (to Esztergom 18.717675,47.742956) |
| Pörböly               | 18.828328,46.199116 | from Bátaszék                                      |

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note:

- **December 2027:** did another excursion train run Mezőfalva - Paks? One did on 22 March 2025. A second year would make it a route.
- **December 2027:** the same for Keszőhidegkút-Gyönk - Tamási and Szabadbattyán - Börgönd (one train on 31 August 2024), and for Zalabér-Batyk - Zalaszentgrót and Uzsa - Uzsabánya (one in May 2023).
- **July 2027:** does a night train to Rijeka use the curve past Zalaegerszeg again? It did in summer 2025.
- **Spring 2027:** has Drávafok - Sellye - Vajszló reopened, or is there a date? Then it gets two Special routes for its excursion trains, split at Sellye.
- **December 2027:** do trains run Somogyszob - Nagyatád again? Buses since 1 August 2023.
- **December 2027:** does the forest railway Mesztegnyő - Felsőkak run again? Out of use since 2021.
- **April 2027:** the forest railways beyond their routes: Baláta - Szenta (on request) and the rest of the Gemenc railway (no scheduled trains in 2026).
