# Romania

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Romania are in `data/egtre/pages/`.

Made in three parts, drawn by the AI on 26 December 2026. Leftover track is in `RO.track-notes.json`.

| Part  | Counties                                                                                                                                      | Prepare it with                               |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| West  | Timiș, Caraș-Severin, Arad, Bihor, Satu Mare, Maramureș, Sălaj, Cluj, Bistrița-Năsăud, Alba, Hunedoara (done 26 December 2026)                | `lab init RO ai-routes/data/gtfs/ro RO-west`  |
| East  | Mureș, Harghita, Covasna, Brașov, Sibiu, and Moldavia: Suceava, Botoșani, Neamț, Iași, Bacău, Vaslui, Vrancea, Galați (done 26 December 2026) | `lab init RO ai-routes/data/gtfs/ro RO-east`  |
| South | Oltenia, Muntenia with București, Dobrogea (done 26 December 2026)                                                                            | `lab init RO ai-routes/data/gtfs/ro RO-south` |

## The timetable

- `ro-railway.gtfs.zip` holds CFR Călători and the private operators, made from data.gov.ro. `mergeFeeds.mjs` keeps the timetable of 2027 alone and leaves out the buses, which have a type of their own (3):

  `node ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/ro --trips=2026- <ro-railway.gtfs.zip>`

- **Its weekdays are two days early:** Monday to Friday comes out as Saturday to Wednesday. After `mergeFeeds.mjs`, make the days again from the official timetables on data.gov.ro ("Mers tren", one dataset for each operator, files `trenuri-2026-2027_….xml`):

  `node ai-routes/tools/romanianDays.mjs ai-routes/data/gtfs/ro <timetable.xml>… --write`

  Take the files by their download links, as the site's robots.txt rules out its search interface. The west and the east were counted before this was found: the levels in their notes hold, but the weekday and weekend counts in their AI notes don't.
- **Fast trains** pass stations that the feed doesn't list. The XML files name every point of a train's way, so count by them where a line has expresses.
- **It covers 13 December 2026 to 11 December 2027.** The file is of 25 December 2026.
- **Transferoviar's trains** were suspended on 5 December 2026 over debts, and most run again since 16 December. Ploiești - Măneciu, Slănic and Târgoviște stay without some until 31 December. Regio Călători's came back on 14 November.
- **It shows trains that buses replace** between Salva and Vișeu de Jos (see below). Nothing in it says so, so search the news for closures.
- Its lines follow the old track where a new one has opened, as at Bătuța. Tell the two apart by the stops and the speed.
- **Refuse automated reading:** profit.ro, informat.ro, capital.ro, clubferoviar.ro, ziaruldebacau.ro, regiocalatori.ro and mersultrenurilor.infofer.ro.
- **Two stations are called Pașcani** in OSM, the other one near Galați. Use coordinates.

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

## The east, entered on 26 December 2026

- **Lines that leave the east** are made to their first split in the south: Brașov - Buda, Buzău - Mărășești, Piatra Olt - Podu Olt and Făurei [east junction] - Barboși.
- **Iași** splits its line though nothing branches off: a city's main station, where no train runs through.
- **Every train between Suceava and Putna reverses** at Dornești, so the line splits there.
- **Triangles:** Mărășești (south and east junction), Tecuci (west junction and Tecuci Nord) and Pașcani (Pașcani Triaj and Pașcani [junction]). Trains use all their sides.
- **No [junction]** where a line has its own track beside another into the station: at Adjud (from Siculeni), Bârlad (from Galați), Brașov, Pașcani (from Târgu Neamț), Roman (from Buhăiești), Vânători (from Odorhei) and Sibiu (from Copșa Mică).
- **Brașov Triaj:** the timetable has five trains a day through this yard, but they stand in for others at the same time when works close the main line. No dates are published, and the track they use at Brașov isn't known. A note only (decided by the admin on 26 December 2026).
- **Sibiu Triaj:** some trains run through the yard, on tracks beside the main line. No route of its own.
- **Vânători - Brașov** follows the old line. The new one, with tunnels at Ormeniș and Homorod, is to be finished in February 2028.
- **Cacica** has two trains a day, though EGTRE says none. Beyond it, to Gura Humorului, none have run since 2022 or before, so Salva - Suceava needs no split there.
- **Suceava - Dornești:** works put one train each way on buses on weekdays, until 26 February 2027. The timetable data doesn't show it.
- **Bârlad - Galați** reopened on 17 November 2026, after the floods of September 2024.
- **`lab todo` still lists** links whose track the timetable data takes the long way round (Voetin, Bucești, Hanu Conachi, Braniștea), Brașov Triaj, those that belong to the south, and three pieces of track under 250 m.
- **`lab check` still lists** as split for nothing: Iași (see above), Moldovița (steam trains one way, diesel ones the other) and Ungheni-Prut (border). The ends at Pașcani are on different platforms. Tecuci - Barboși and Făurei - Barboși cross south of Barboși, as they do on the ground.
- **Closed lines** with a note: Făurei - Tecuci, Bârlad - Fălciu, Dolhasca - Fălticeni, Crasna - Huși, Comănești - Moinești, Cacica - Gura Humorului, Dornești - Vicșani, Galați - Giurgiulești and the forest railway at Comandău. Others, such as Leorda - Dorohoi, Bălăușeri - Praid and Mărășești - Panciu, are no track on our map.
- The atlas (maps 108 and 109) was gone through. OSM's own tags for preserved and narrow-gauge track were not, as there is no local extract of Romania.

## The south, entered on 26 December 2026

- **București - Giurgiu** is being rebuilt, until September 2028. București Progresu [junction] - Giurgiu Nord is inactive since 16 March 2026, and Giurgiu - Giurgiu Nord since 13 December, when the last trains by Videle became buses. București Nord - București Progresu kept its trains then (Adevărul, 16 March 2026) and special ones ran on 19 and 20 September, but the timetable from 13 December has none. No source says which day was the last: Chiajna - București Progresu [junction] - București Progresu is inactive without a date (agreed by the admin on 26 December 2026).
- **București - Ruse** by Videle has one train a day until 4 April 2027. Then the line across the Danube closes, until 13 December 2027.
- **Mangalia - Constanța** is inactive since 3 November 2026, when the embankment slid. The 30 days the repair was to take have passed, and no new date was found. The line stays split at Constanța, though nothing branches off there (both decided by the admin on 26 December 2026).
- **Brașov - Ploiești Vest**, approved with the east, was split at Buda, where the line to Slănic ends, with the admin's yes.
- **Triangles:** Pajura and Bucureștii Noi, Pantelimon (west and south junction), Ploiești (Vest, Triaj and Sud) and Făurei (east and south junction). Trains use all their sides. At Pajura [junction] the lines are on two tracks without a switch between them.
- **Jiu [junction], Armășești [junction]** are where lines part after several km side by side from Craiova and Urziceni, and **Golenți [junction]** where those to Calafat and Vidin do.
- **No [junction]** where a line has its own track beside another into the station: at Ploiești Sud (from Măneciu and Urziceni), Ploiești Vest (from Târgoviște), Buzău (from Nehoiașu) and Medgidia (from Tulcea).
- **Teiș**, not Târgoviște, is where the lines to Pietroșița, Ploiești and Titu meet.
- **Lunca Budieni - Copăcioasa** has two lines: the northern one for fast trains, the southern one for those that stop at Budieni.
- **Constanța:** five summer trains a day come in over the curve by Medeea. It has a note, as others between the same places run direct.
- **Drobeta Turnu Severin** splits its line though nothing branches off: buses replace the trains west of it from February 2027.
- **Transferoviar's** trains between Târgoviște and Ploiești Sud, the only pair there, are cancelled until 31 December 2026.
- **`lab todo` still lists** links whose track the timetable data takes the long way round (Carpați, București Triaj, Mostiștea, Brazi, Breaza, Medgidia - Nicolae Bălcescu, Voetin), the second track at Gura Motrului, and 230 m of a curve at Făurei.
- **`lab check` still lists** as split for nothing: Chiajna and Giurgiu Nord (what branches off is inactive), Constanța and Drobeta Turnu Severin (see above).
- **Closed lines** with a note: Costești - Roșiori Nord, Roșiori Nord - Turnu Măgurele, Alexandria - Zimnicea, Băbeni - Alunu, Slobozia Veche - Țăndărei, Urziceni - Făurei, Medgidia - Negru Vodă, Strehaia - Motru, Ion Luca Caragiale - Moreni and the ring line round București. Golenți - Poiana Mare is no track on our map.
- The atlas (maps 110 and 111) was gone through. No heritage railway was found. OSM's own tags for preserved and narrow-gauge track were not gone through, as there is no local extract of Romania.
- **For Bulgaria:** Ruse Razpredelitelna - Ruse, and the line from Vidin to Sofia, which leaves the one to Golenți 1 km from Vidin.

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note:

- **June 2027:** does a steam train run Câmpeni - Abrud? EGTRE says it does once a year, without a date.
- **June 2027:** do Ferotrafic's trains run over the curve past Buzău (Boboc - Buzău Sud)? It plans two each way from 12 June to 5 September 2027. It planned them for 2026 as well, and they never ran.
- **June 2027:** does a train run to Capu Midia again? A railcar was announced from București Băneasa for 30 April to 3 May 2026.
- **June 2027:** do passenger trains run between Galați and Cahul? They were planned for summer 2026.
- **August 2027:** does a steam train run at Comandău, at the village festival?
- **December 2027:** is the Mocănița Sibiu extended from Cornățel to Cașolț?
- **December 2027:** do passenger trains run Caransebeș - Oțelu Roșu again? Freight trains were expected at the end of 2026.
- **December 2027:** do trains run Sânnicolau Mare - Cenad again? Buses since 11 February 2024.
- **December 2027:** do trains run on the narrow-gauge line Teaca - Râciu? It had only a velorail in 2026.
