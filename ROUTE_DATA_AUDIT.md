# Route data audits

Findings from audits of the route data that were reviewed and **accepted as they are**. The audit itself is the `route-audit` skill (`.claude/skills/route-audit/SKILL.md`, over `npm run auditRoutes`). A later audit reports only what is new here, or what has grown. Label conventions are in `CLAUDE.md` ("Route labels").

## Accepted overlaps between valid routes (2026-11-14)

- **Poznań Franowo [junction] → Kobylnica** and **Złotniki → Poznań Franowo [junction]** (3.3 km): intentional. Brief parallel running is fine for Special routes.
- **Ferencváros → Kőbánya-Kispest** and **Ferencváros → Ferencváros [junction]** (1.2 km): the OSM track layout allows no parallel path there.
- **Watarase Keikoku Line: Aioi → Kiryū** and **Ryōmō Line: Isesaki → Kiryū** (1.35 km): a pathfinder artefact, tolerable.
- **Hitahikosan Line: Jōno → Tagawa-Ita** and **Tagawa Line: Tagawa-Ita → Yukuhashi** (1 km): really shared single track.
- Approaches into Wrocław (**Kamieniec Ząbkowicki → Wrocław** and **Świdnica → Wrocław**; **Jaworzyna Śląska → Wrocław** and **Rudna Miasto → Wrocław**) and into Poznań (**Krzyż → Poznań** and **Złotniki → Poznań**), about 1.9 km each: too few tracks in OSM to draw them in parallel.
- Overlaps of 0.7 km or less at stations and junctions are normal.
- **Tomaszów Mazowiecki → Radzice [west junction]** and **Tomaszów Mazowiecki → Spała** (0.73 km, 2026-11-15): the shared stretch out of the station. The same goes for **Tachov → Planá** and **Planá → Svojšín**, and **Šabac → Ruma** and **Zvornik → Šabac** (0.73–0.74 km, 2026-11-27).
- **Veleliby → Kopidlno** and **Dolní Bousov → Kopidlno** (1.1 km west of Kopidlno), and **Kladno → Hostivice**, **Rudná u Prahy → Hostivice** and **Noutonice → Hostivice** (about 1 km west of Hostivice, each pair) (2026-11-27): the approach the lines share into the station. The same goes for **Ried im Innkreis → Braunau am Inn** and **Braunau am Inn → Steindorf** (1.1 km), and **Mals → Bolzano** and **Trento → Bolzano** (1.3 km) (2026-12-03).

## Two routes between the same points (2026-11-15)

- **Ercsi [junction] → Százhalombatta** and **Lunca Budieni → Copăcioasa** each exist twice, on purpose: alternate routes on separate tracks, tagged "Long-distance trains" and "Regional trains". A pair tagged apart like this on separate tracks is intended. So are the Austrian ones (2026-12-03): **Melk [junction] → Groß Sierning [junction]**, **Ybbs an der Donau [junction] → Pöchlarn [junction]**, **St. Johann-Weistrach → St. Peter-Seitenstetten [junction]**, **St. Valentin → St. Johann-Weistrach**, **Weststeiermark → Wettmannstätten** (Wieserbahn via Groß St. Florian, and the Koralmbahn) and **Fritzens-Wattens [junction] → Knoten Stans [junction]**.
- **Port Island Line: Naka-Kōen → Shimin Hiroba** exists twice, once direct (1.1 km) and once around the loop via Kita-Futō (2.5 km). Trains take the direct line in one direction and the loop in the other.
- In Japan, the same From → To on two differently named lines (a Shinkansen and the main line, JR and a private or third-sector line beside it) is two parallel lines, not a duplicate.

## Checked and fine

- **Sasebo → Imari** (Matsuura Railway) is 80.7 km for 18 km in a straight line: the line goes around the peninsula.
- Long, winding routes that are correct: **Oravița → Anina** (2.4× the straight line), **Pernik Razpredelitelna → Voluyak** (2×, by the Hrabarsko bypass), **Vidin → Brusartsi** (2.2×).
- More detours that follow the line itself (2026-11-27, checked by the stations along them): **Mokra Gora → Šargan Vitasi** (the Šargan Eight), **Nezvěstice → Rokycany**, **Vejprty → Chomutov**, **Roudnice nad Labem → Vraňany**, **Nové Město pod Smrkem → Jindřichovice pod Smrkem**, **Győr → Győrszabadhegy** (via Győr-Gyárváros), **Vidin → Golenți [junction]** (over the Danube bridge), **Ano Lechonia → Milies**, **Praha-Vysočany → Praha-Libeň**, and in Japan the **Yurikamome**, **Uchibō Line**, **Kisei Main Line**, **Ibusuki Makurazaki Line** and **Kōya Line**. Also (2026-12-03) **Wies-Eibiswald → Weststeiermark** (via Deutschlandsberg), **Feldbach → Bad Gleichenberg**, **Salzburg → Salzburg Gnigl** (via Salzburg Sam) and **Reda → Hel** (along the peninsula).
- **Bologna Arcoveggio [junction] → Bologna Arcoveggio** (2026-12-03) ends at the Arcoveggio service station, about 900 m from where the Bologna routes meet, and joins no other route there. Intended: trains use it when the main station can't be reached. The service station isn't in OSM as a station.
- **Uozu** (魚津, うおづ) has no macron (2026-12-03). OSM's "Uōzu" is a wrong romanization: u + o is not a long ō.
- **Makov → Čadca** ends about 260 m from the other Čadca routes (2026-11-27): the Makov trains have their own platform, Makovské nástupište in OSM.
- **Csömödér → Csömödér [junction]** (0.24 km) is a real stub into the forest railway's station.
- **Inō / Ino** and **Narutō / Naruto** are four different stations (居能 / 井野, 成東 / 鳴門).
- **Moldovița → Vatra Moldoviței** and **Szilvásvárad Fatelep → Szalajka Fátyol-vízesés** use the stop names from the operators' websites. OSM has other names there ("Mănăstirea Moldovița", "Szalajka-Fatelep"), and the operator wins. This happens on small heritage and forest railways, where an operator's own name beats OSM's.
- Endpoints with no OSM station nearby (2026-11-15), probably stations missing from OSM, which is common. Not checked one by one: **Waliły**, **Żabno**, **Criscior**, **Vydrovo-Konečná**, and in Japan **Tenjimbashisuji Rokuchōme**, **Kira-Yoshida**, **Kannoura**, **Kōiki-kōen-mae**, **Torokko Kameoka**.
- More endpoints with no OSM station nearby (2026-11-27), checked by the admin: **Žacléř**, **Kolín-Sendražice** (the Kolín sugar-beet narrow-gauge railway) and **Zbýšov-Důl Jindřich**.
- Heritage lines without passenger stations in OSM (2026-11-30): **Schwarzenau → Waldhausen** (none on the whole Zwettl–Martinsberg branch) and **Mistelbach Lokalbahnhof → Prinzendorf-Rannersdorf**. On a line left only to tourist trains, OSM tends to tag the stations abandoned, which the import drops. Expected, not an error.
- **Junctions under ÖBB's own names** (2026-11-30): **Gummern [junction]**, 1.7 km out of Villach Hbf and well away from Gummern itself, as **Knoten Stans** and **Knoten Radfeld**. The operator's name for a junction wins over the nearest place.
- **Talstation St. Wolfgang → Schafbergspitze** (2026-11-30): the Schafbergbahn's own name for the valley station, where OSM has "St. Wolfgang Schafbergbf". The operator wins, as on the other small tourist lines above.
- **Senice na Hané → Olomouc** ends about 190 m from where the other Olomouc routes meet (2026-11-27): the trains use a bay platform there.
- **Tokyo** is written without macrons (2026-11-27), an exception to the macron rule for now, as JR spells it.
- Usage tags that look unusual for their type but are right (2026-11-27): **Kolešovice → Krupá** is Regular with "Regularly in summer" (timetabled, on random summer days); **Maltanka → Zwierzyniec** is Heritage with "Daily" (a park railway that runs every day); **Praha-Bubny → Sluncová [junction]** is Regular with "Daily" and "Excursions" (one timetabled train a day around midnight, plus excursions). **Maria Himmelfahrt → Klobenstein** (the Rittner Bahn, 2026-12-03) is Heritage with "Daily": a tourist line running every day, even though Klobenstein is a village.
- Usage types checked against the rule written on 2026-11-30 (root CLAUDE.md): **Tarnów → Żabno** stays Heritage (steam trains run there as a tourist line). **Netolice → Dívčice**, **Čelákovice → Mochov**, **Hněvčeves → Smiřice**, **Moldava nad Bodvou → Medzev**, **Rumburk → Ebersbach** and **Číčenice → Týn nad Vltavou** stay Special: state track with one-off enthusiast rides, not given over to tourist traffic. **Koidula → Piusa** stays Regular: the Tartu train extended in summer.
- **"Seasonal" is fine in Japan** (2026-11-27), which tags its own way. In Europe it is a retired tag, which the script reports.
- Stations shared by a metro and trains (2026-11-16) are in OSM, but `pruneData` drops a `subway=yes` station whose `station` tag lists `subway` alone (`isMetroOnlyStation`). **Oshiage**, **Sengakuji**, **Kotake-Mukaihara**, **Misasagi**, **Kaizuka** and **Meinohama** are tagged that way (fix in OSM: `station=train;subway`). **Akaike** is a shared station too, not checked.
