# Romania

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Romania are in `data/egtre/pages/`.

Made in three parts, drawn by the AI on 26 December 2026. Leftover track is in `RO.track-notes.json`.

| Part  | Counties                                                                                                                       | Prepare it with                               |
| ----- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| West  | Timiș, Caraș-Severin, Arad, Bihor, Satu Mare, Maramureș, Sălaj, Cluj, Bistrița-Năsăud, Alba, Hunedoara (done 26 December 2026) | `lab init RO ai-routes/data/gtfs/ro RO-west`  |
| East  | Mureș, Harghita, Covasna, Brașov, Sibiu, and Moldavia: Suceava, Botoșani, Neamț, Iași, Bacău, Vaslui, Vrancea, Galați          | `lab init RO ai-routes/data/gtfs/ro RO-east`  |
| South | Oltenia, Muntenia with București, Dobrogea                                                                                     | `lab init RO ai-routes/data/gtfs/ro RO-south` |

## The timetable

- `ro-railway.gtfs.zip` holds CFR Călători and the private operators, made from data.gov.ro. `mergeFeeds.mjs` keeps the timetable of 2027 alone and leaves out the buses, which have a type of their own (3):

  `node ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/ro --trips=2026- <ro-railway.gtfs.zip>`

- **It covers 13 December 2026 to 11 December 2027.** The file is of 25 December 2026.
- **Transferoviar's trains** were suspended on 5 December 2026 over debts, and most run again since 16 December. Ploiești - Măneciu, Slănic and Târgoviște stay without some until 31 December. Regio Călători's came back on 14 November.
- **It shows trains that buses replace** between Salva and Vișeu de Jos (see below). Nothing in it says so, so search the news for closures.
- Its lines follow the old track where a new one has opened, as at Bătuța. Tell the two apart by the stops and the speed.
- **Refuse automated reading:** profit.ro and informat.ro.

## The west, entered on 26 December 2026

- **Arad - Ilia [junction]** runs through the Bătuța tunnel, on the new line opened in July 2025. The old one by the river was to be kept for local trains, and EGTRE says it is. But since 14 December 2025 at the latest they skip every other stop of the old line and are too fast for it (Lalașinț has a stop on both). So the old line has a note only, and the user note mentions it (decided by the admin on 26 December 2026).
- **Ilia - Simeria** has the new line across the Mureș before Vețel, open since 11 November 2025. The old one by Brănișca, already taken up, gets no route, so nothing splits there (decided by the admin on 26 December 2026).
- **Timișoara [west junction] - Ronaț [junction]** is inactive: the trains to Jimbolia were diverted over this curve for much of 2026. They run direct again, in 15 minutes from Săcălaz, on track that OSM has as under construction (confirmed by the admin on 26 December 2026).
- **OSM errors:** the track west of Timișoara Nord towards Jimbolia, and north of Ronaț Triaj towards Lovrin, is tagged as under construction, though trains run.
- **Oradea - Cluj Napoca** is inactive while it is being rebuilt: a major line that may reopen fairly soon (confirmed by the admin on 26 December 2026).
- **Every train reverses** at Baia Mare and Valea Vișeului, so the lines split there.
- **Salva - Vișeu de Jos** is inactive since 19 November 2026, with buses, as a viaduct near Romuli is unsafe: for at least a year, without a date (decided by the admin on 26 December 2026). Trains run again between Sighetu Marmației and Vișeu de Jos since 9 December, so the line splits at Vișeu de Jos.
- **Satu Nou [junction]** is where the lines from Lovrin to Periam and Ronaț Triaj part, and **Coșlariu [junction], Podu Mureș [junction]** are the corners of the triangle south of Teiuș.
- **Salva - Suceava** (217 km) reaches into the east. Nothing with trains branches off at Gura Humorului.
- **Botiz [junction] and Beclean pe Someș [junction]** are where the lines to Halmeu and Baia Mare part, and those to Salva and Măgheruș Șieu, after over 4 km side by side from the station. One route covers both tracks (the admin's correction, 26 December 2026).
- **Vințu de Jos - Sibiu** runs into Sibiu on its own track, beside the one from Copșa Mică for the last 1.6 km. That line, which comes with the east, takes the other track (the admin's correction, 26 December 2026).
- **Târgu Jiu** splits the line from Simeria to Lunca Budieni, as the line to Rovinari and Turceni leaves there. It comes with the south (the admin's correction, 26 December 2026).
- **Ilia [junction]** is where the lines to Vărădia and Lugoj part, after 3.6 km side by side from the station without a switch between them. One route covers all their tracks (decided by the admin on 26 December 2026).
- **No split** on the way into Timișoara Nord, where Cruceni and Jimbolia share a track.
- **`lab todo` still lists** the links Lalașinț - Bârzava Nouă and Lalașinț - Vărădia, as the timetable data puts the stop on the old line, and Timișoara Nord - Săcălaz, whose track is an OSM error. The others belong to the east.
- **`lab check` still lists** as split for nothing: Beclean pe Someș (the extra split at Beclean pe Someș [junction] follows), Curtici (border), Luduș (the line to Târgu Mureș comes with the east), Târgu Jiu (the line to Rovinari comes with the south), Ilia (the extra split at Ilia [junction] is just before it), Timișoara [west junction] and Ronaț [junction] (what branches off is inactive). Ends that face each other at Lugoj and Luduș are on tracks no path joins. Brad has two railways.
- **Closed lines** with a note: Ciumeghiu - Holod - Vașcău, Ineu - Cermei, Sânnicolau Mare - Cenad, Simeria - Hunedoara, Petroșani - Lupeni, Turda - Câmpia Turzii, Caransebeș - Oțelu Roșu and others. Several more, such as Oradea - Băile Felix and Vișeu de Jos - Borșa, are no track on our map.
- The atlas (maps 107 and 108) was gone through, and OSM's preserved and narrow-gauge track.

## For the east and south

- Heritage: Moldovița - Argel, Sovata - Câmpu Cetății, and Cornățel - Hosman of the Sibiu - Agnita line.
- Luduș - Târgu Mureș - Deda starts on the end of Războieni - Luduș.
- South: București - Giurgiu by Jilava has no trains since spring 2026, until 2028 at the earliest. Giurgiu - Ruse closes in April 2027 for at least eight months. Constanța - Mangalia was cut between Eforie Nord and Eforie Sud in November 2026: check whether trains are back.
- When did the last trains run by Cacica? If in 2025 or later, that line is inactive, and Salva - Suceava splits at Gura Humorului.

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note:

- **June 2027:** does a steam train run Câmpeni - Abrud? EGTRE says it does once a year, without a date.
- **December 2027:** do passenger trains run Caransebeș - Oțelu Roșu again? Freight trains were expected at the end of 2026.
- **December 2027:** do trains run Sânnicolau Mare - Cenad again? Buses since 11 February 2024.
- **December 2027:** do trains run on the narrow-gauge line Teaca - Râciu? It had only a velorail in 2026.
