# Hungary

Read with `README.md` and `BRIEF.md`. EGTRE's three pages on Hungary are in `data/egtre/pages/`.

Made in three parts, in this order: west and east were decided on 24 December 2026, and the east was cut again on 25 December 2026. Leftover track is in `HU.track-notes.json`.

| Part   | Counties                                                                                                                            | Prepare it with                                |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| West   | Győr-Moson-Sopron, Komárom-Esztergom, Vas, Veszprém, Fejér, Zala, Somogy, Tolna, Baranya (approved 25 December 2026)                | `lab init HU ai-routes/data/gtfs/hu HU-west`   |
| Middle | Budapest, Pest, Nógrád, Heves, Bács-Kiskun (approved 26 December 2026)                                                              | `lab init HU ai-routes/data/gtfs/hu HU-middle` |
| East   | Jász-Nagykun-Szolnok, Csongrád-Csanád, Békés, Hajdú-Bihar, Szabolcs-Szatmár-Bereg, Borsod-Abaúj-Zemplén (approved 26 December 2026) | `lab init HU ai-routes/data/gtfs/hu HU-east`   |

The lines across the borders to Slovakia, Austria, Slovenia, Croatia and Serbia were made with those countries, and those to Romania with the east.

## The timetable

- `gtfsMavMenetrend.zip` holds MÁV, GYSEV within Hungary, the HÉV and the Gyermekvasút. The admin downloads it with a personal key (where to find it: `data/README.md`). It is not to be republished or passed on. `mergeFeeds.mjs` makes the trains into `data/gtfs/hu/`, for the whole country:

  `node ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/hu --rail=V3714_403,V3833_403 ai-routes/data/gtfs/gtfsMavMenetrend.zip`

  The two in `--rail` are the tram-train Szeged - Hódmezővásárhely, which counts as a tram there. Replacement buses have a type of their own (700) and are left out.
- **It covers 21 December 2026 to 23 June 2027.** Only 19 and 20 June show the summer timetable, and 21 to 23 June are empty. MÁV's seasons: winter to 25 April and from 20 September, spring and autumn 26 April to 18 June and 30 August to 19 September, summer 19 June to 29 August 2027.
- **`lab init` starts some links on the wrong track**, at Orosháza, Szentes and others, and takes them the long way round. The trains a day that `add` prints are then too many or too few: count by stops.
- **Not in it:** the forest and museum railways but the Balatonfenyves one, and most closures. MÁV lists those of the next weeks at https://www.mavcsoport.hu/mav-szemelyszallitas/belfoldi-utazas/vaganyzar. The one between Balatonfüred and Szabadbattyán (1 February to 25 April, 4 October to 11 December 2027) is known from the press only.
- GYSEV's works between Sopron and Szombathely are to end in late 2027, without dates for closures.
- **Refuse automated reading:** veol.hu, kisalfold.hu, kimittud.hu, nool.hu, boon.hu, szoljon.hu, kemma.hu, felegyhazikozlony.hu, szallas.hu, beol.hu, delmagyar.hu and bezinavolgyikisvasut.hu (the Szob forest railway). The timetables on egererdo.hu (Mátravasút, Szilvásvárad, Felsőtárkány) open only by hand. Search results give the gist of their articles.

## The west, entered on 25 December 2026

- **Ercsi [junction] - Százhalombatta** is there twice, as the new line passes Ercsi: "Stopping trains" by Ercsi, "Fast trains" past it. They run side by side for the last 3.3 km, but each has two tracks of its own to the station, without a switch between them, so there is no split at Dunai Finomító (decided on 25 December 2026).
- **Harka [junction]** is where the line to Szombathely leaves the one to Deutschkreutz. Sopron - Deutschkreutz, made with Austria, was split there (the admin's yes, 25 December 2026).
- **Dunaújváros and Pécs** split their lines because every train ends or reverses there.
- **Balatonkeresztúr [junction] and Zirc** split theirs for lines with excursion trains alone, to Böhönye and Dudarbánya.
- **No split** at Győr-Gyárváros, Kaposszentjakab, Kaposvár and Zalaegerszeg: each line has its own track into the main station.
- **`lab check` still lists** as split for nothing: the borders (Bajánsenye, Magyarbóly, Rajka, Szentgotthárd), Dunaújváros, Pécs. Side by side: Kaposvár - Dombóvár alsó with Kaposvár - Siófok, and the narrow-gauge line at Lenti with the main one.
- **Drávafok - Sellye - Vajszló** has only a note, though excursion trains ran there in 2023 and 2026: it is shut to all trains since autumn 2026 for new sleepers, with no date for the reopening (decided on 25 December 2026).
- The atlas (maps 96 and 97) was gone through, and OSM's preserved and narrow-gauge track.

## The middle, entered on 25 December 2026

- **Rákosrendező** splits the lines from Budapest-Nyugati to Angyalföld and Istvántelek. They part 1.3 km north of it, and share the tracks south of it (decided on 25 December 2026).
- **Keleti - Ferencváros** runs beside two other lines for 3 km each. No split, as each line has its own tracks into the station.
- **Rákos [junction], Újpalota [junction]:** the ways from Kőbánya felső and from Rákos to the north meet there. Summer trains use the curves to Kőbánya felső and Istvántelek.
- **Kőbánya felső - Rákos** has two ways, up to 100 m apart, and trains use both. One route, as two can't share both ends. The other way has a track note.
- **Érd:** the lines to Székesfehérvár and Pusztaszabolcs cross there. Érd alsó, Érd felső and Érd are tied together by short routes, one for each curve with trains.
- **Verőce [junction] and Vác [junction]:** the line to Drégelypalánk leaves north of Vác, the one to Vácrátót south of it. Trains of both terminate at Vác, but nothing branches off there, so it is no split (decided on 25 December 2026).
- **Kecskemét [junction]** is where the lines to Kiskunfélegyháza and Lakitelek part, and **Gyöngyös [junction]** where the two of the Mátravasút do.
- **Lajosmizse and Balassagyarmat** are splits because the path between the far ends is shorter another way: from Budapest to Kecskemét by Cegléd, and from Drégelypalánk to Galgamácsa by Vác.
- **Baja** is no split, though all trains terminate there: nothing branches off, and they don't reverse (decided on 25 December 2026).
- **`lab check` still lists** as split for nothing: Balassagyarmat and Lajosmizse (see above) and Nagyirtáspuszta (two railways meet). At Közvágóhíd the HÉV ends beside the line to Kelebia, without a connection.
- **Museum and park railways:** the one in the Skanzen at Szentendre has a route, as it links named stops (decided on 26 December 2026). The ring in the bear park at Veresegyház (1.2 km) has a note alone, as it brings visitors back to where they got on. The cogwheel railway in Budapest is tram line 60, so it has a note too.
- **Closed lines** with a note: Balassagyarmat - Ipolytarnóc (buses since 1 August 2023), and Kál-Kápolna - Kisterenye, Kiskőrös - Kalocsa, Kunszentmiklós-Tass - Dunapataj and Fülöpszállás - Kecskemét (closed in March 2007).
- **Line 150, Budapest - Kelebia,** has trains again from 9 January 2027. Its first timetable runs to 19 February 2027 (https://www.mavcsoport.hu/150), and the feed has no trains there in April and June.
- The atlas (maps 96 to 99) was gone through.

## The east, entered on 26 December 2026

- **Szeged [junction]** is where the lines to Kiskunfélegyháza, Hódmezővásárhely and Röszke come together, 2 km before the station: only two main tracks lead in from there.
- **Miskolc [junction]** is the south corner of the triangle. The curve to Miskolc-Gömöri has one train on Fridays and one on Sundays.
- **Dévaványa and Bánréve** split their lines because every train reverses there, and **Tiszalök** because trains to Görögszállás and Debrecen leave the same way.
- **Mezőhegyes** is a split because the path between Orosháza and Kétegyháza is shorter by Békéscsaba.
- **Hódmezővásárhely** splits its line for the excursion trains to Makó and Újszeged. They ran in 2025 and 2026, straight on through Makó, so there is no split there.
- **No split** at Vésztő, Kunszentmárton, Tiszafüred and Fehérgyarmat: nothing with trains branches off. Nor on the way into Debrecen from the west and Nyíregyháza from the south, where each line has its own track.
- **Tram-train Szeged - Hódmezővásárhely:** it shares the main line from Szeged-Rókus to Hódmezővásárhelyi Népkert, so it has no route of its own, and is in the note.
- **Újszász - Szolnok:** trains between Budapest and Szolnok that call at neither Újszász nor Cegléd are taken to run this way, the shorter one. The timetable doesn't say.
- **Debrecen - Nagykereki** (line 106) has only a note: no trains since 18 October 2025, and the track is lifted as far as Sáránd (decided on 26 December 2026).
- **Closed lines** with a note: those closed on 1 August 2023 (Karcag - Tiszafüred, Lakitelek - Kunszentmárton, Abaújszántó - Hidasnémeti, Kocsord alsó - Csenger, Makó - Mezőhegyes - Battonya), Nyékládháza - Mezőcsát (2007) and Tiszaújváros - Tiszapalkonya-Erőmű (2013). Szilvásvárad - Putnok and other lines closed in 2009 are no track on our map, so they have none.
- **`lab check` still lists** as split for nothing: the borders (Biharkeresztes, Hidasnémeti, Lőkösháza, Nyírábrány, Röszke), Mezőhegyes and Záhony. Side by side: Apafa - Nyíregyháza with Nyíregyháza - Nyírbátor, for 4 km into a main station.
- The atlas (maps 97 to 99) was gone through, and OSM's preserved and narrow-gauge track.

## Open ends

- **Romania:** the lines over the border end at Episcopia Bihor, Salonta, Curtici and Valea lui Mihai, on the track beside the station. The next line starts at the same point.
- **Ukraine** is not on the map, so trains to Chop end at Záhony. The user note says so.

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note:

- **December 2027:** did another excursion train run Mezőfalva - Paks? One did on 22 March 2025. A second year would make it a route.
- **December 2027:** the same for Keszőhidegkút-Gyönk - Tamási and Szabadbattyán - Börgönd (one train on 31 August 2024), and for Zalabér-Batyk - Zalaszentgrót and Uzsa - Uzsabánya (one in May 2023).
- **December 2027:** did another excursion train run Kál-Kápolna - Kisterenye (one on 2 August 2025) or Ludas - Visonta (one announced for 6 December 2025)?
- **December 2027:** do trains run Balassagyarmat - Ipolytarnóc again?
- **April 2027:** do trains run on the Kecskemét narrow-gauge railway again, at first to Törökfái? Test runs began in 2026.
- **July 2027:** does a night train to Rijeka use the curve past Zalaegerszeg again? It did in summer 2025.
- **Spring 2027:** has Drávafok - Sellye - Vajszló reopened, or is there a date? Then it gets two Special routes for its excursion trains, split at Sellye.
- **December 2027:** do trains run Somogyszob - Nagyatád again? Buses since 1 August 2023.
- **December 2027:** does the forest railway Mesztegnyő - Felsőkak run again? Out of use since 2021.
- **December 2027:** did another excursion train run Mátészalka - Csenger (one announced for 28 March 2026), Makó - Mezőhegyes - Battonya (one on 12 April 2025), Tiszaújváros - Tiszapalkonya-Erőmű and Mezőkeresztes-Mezőnyárád - Bükkábrány (one announced for 6 December 2025), or Sajóecseg - Sajóbábony (one announced for 20 September 2025)?
- **December 2027:** do trains run Debrecen - Sáránd - Nagykereki again? The new line to Sáránd needs a route of its own.
- **December 2027:** is there a date for trains on any of the lines closed on 1 August 2023? Nyékládháza - Tiszaújváros got them back on 1 September 2026.
- **April 2027:** does the narrow-gauge railway at the Hortobágy fishponds run again? Out of use since 2024 or earlier.
- **April 2027:** the forest railways beyond their routes: Baláta - Szenta (on request) and the rest of the Gemenc railway (no scheduled trains in 2026).
