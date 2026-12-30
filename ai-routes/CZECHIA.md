# Czechia

Read with `README.md` and `BRIEF.md`. EGTRE's three pages on Czechia are in `data/egtre/pages/`.

Made kraj by kraj, starting with Zlínský, then Moravskoslezský and Olomoucký (decided on 25 December 2026). Jihomoravský, Kraj Vysočina, Pardubický, Královéhradecký, Liberecký, Ústecký and Karlovarský came next, and then come Praha and Středočeský, before Plzeňský, so that they don't end up encircled. Those two are one area, entered in parts that are approved one at a time (both decided on 25 December 2026).

| Kraj                  | Prepare it with                               | State                                              |
| --------------------- | --------------------------------------------- | -------------------------------------------------- |
| Zlínský               | `lab init CZ ai-routes/data/gtfs/cz CZ-72`    | Done, 27 routes, all approved                      |
| Moravskoslezský       | `lab init CZ ai-routes/data/gtfs/cz CZ-80`    | Done, 58 routes, all approved, 3 of them inactive  |
| Olomoucký             | `lab init CZ ai-routes/data/gtfs/cz CZ-71`    | Done, 38 routes, all approved                      |
| Jihomoravský          | `lab init CZ ai-routes/data/gtfs/cz CZ-64`    | Done, 50 routes, all approved                      |
| Vysočina              | `lab init CZ ai-routes/data/gtfs/cz CZ-63`    | Done, 21 routes, all approved                      |
| Pardubický            | `lab init CZ ai-routes/data/gtfs/cz CZ-53`    | Done, 30 routes, all approved                      |
| Královéhradecký       | `lab init CZ ai-routes/data/gtfs/cz CZ-52`    | Done, 42 routes, all approved                      |
| Liberecký             | `lab init CZ ai-routes/data/gtfs/cz CZ-51`    | Done, 32 routes, all approved                      |
| Ústecký               | `lab init CZ ai-routes/data/gtfs/cz CZ-42`    | Done, 88 routes, all approved, 4 of them inactive  |
| Karlovarský           | `lab init CZ ai-routes/data/gtfs/cz CZ-41`    | Done, 38 routes, all approved                      |
| Praha and Středočeský | `lab init CZ ai-routes/data/gtfs/cz CZ-10-20` | Done, 127 routes, all approved, 1 of them inactive |
| Plzeňský              | `lab init CZ ai-routes/data/gtfs/cz CZ-32`    | Done, 33 routes, all approved                      |
| Jihočeský             | `lab init CZ ai-routes/data/gtfs/cz CZ-31`    | Done, 36 routes, all approved                      |

A kraj's border comes from Nominatim, as `data/areas/<ISO code>.geojson`.

## Usage type

**Tourist trains in the national timetable on a public line are Regular**, with the tag for how often, even where no other trains run (Svobodné Heřmanice - Kylešovice [junction], Malá Morávka - Bruntál; decided on 25 December 2026). It is a special case of Czechia. It holds for Dolní Bousov - Kopidlno too, though AŽD owns that line, and for Česká Kamenice - Kamenický Šenov, though KŽC does (both decided on 25 December 2026). **Čelákovice - Mochov is Special** (decided on 25 December 2026): it is in the national timetable, but one train a year is not a regular service. Krupá - Kolešovice, with 14 days a year, is Regular. Excursion trains over works and mining lines stay Special. So does Tovačov - Kojetín (decided on 25 December 2026): its summer trains used to be in the national timetable, but are now run independently, and the timetable of the line is empty but for 13 December 2026.

**Žacléř - Královec is Heritage & tourist** (decided on 25 December 2026): a privately owned line with a club's tourist trains alone, outside the national timetable.

**The narrow-gauge lines from Jindřichův Hradec are Heritage & tourist**, both the one to Obrataň and the one to Nová Bystřice (decided on 25 December 2026). They run daily in season and the kraje pay for them, but they are for tourists, and far slower than the buses. The national timetable has their trains only as far as the first station out of Jindřichův Hradec, Horní Skrýchov and Jindřiš, but with the running days of 2027.

## The timetable

- `data/gtfs/cz` is Oběhy's GTFS (licence CC0) of the national timetable, version of 24 December 2026. It covers the whole timetable year, 13 December 2026 to 11 December 2027, every operator, the small excursion ones included (KŽC Doprava, Railway Capital).
- To renew it, download https://motis.obehy.cz/get-feeds/cz-czptt-gtfs.zip, then `node ai-routes/tools/czechFeed.mjs ai-routes/data/gtfs/cz <the zip>`. It joins the trains that the feed cuts where a line's name changes, and leaves out the buses, which the feed marks as such.
- **The version of 23 December was checked on 25 December 2026** against the source, Správa železnic's XML at https://portal.cisjr.cz/pub/draha/celostatni/szdc/2027/ (the yearly file, and one file for each change since). Of the 12,944 trains in both, 12,940 have the same stops, and the other four have more stops in Germany. Of the 1,394 trains with fewer days or none, 1,386 have a published cancellation. In a sample of 25 of those, 24 had the same days, and one differed by a day. The numbers of trains over the borders agree with the Slovak, Polish and Austrian timetables.
- **Trains end at the border stations** in it: those to Slovakia at Střelná, or at Horní Lideč where they don't stop at Střelná. So the trains counted between Horní Lideč and Střelná are too few.
- **Suspicious links:** where a station's lines aren't joined near its point, `lab init` finds a way of 100 km round. `BRANCHES` in `czechFeed.mjs` gives the trains of one line a point on their own track. A station can have several. Add to it when a new kraj lists such links.
- idos.cz bars collecting its data: don't use it.

## Zlínský kraj

EGTRE, the timetable, the atlas (maps 89 and 95) and the web were gone through on 25 December 2026. The search of OSM for museum track failed, as Overpass was overloaded, but the local map data shows only the two short lines below.

### Where lines are split

- **Kunovice** is a triangle, with a [north junction] and a [south junction]. Its south to east side has 4 trains a day one way and one the other.
- **Ústí u Vsetína [junction]**: the line to Velké Karlovice parts there, before its own halt, which the main line passes at 37 m. Vsetín itself is no end, as only one line runs through.
- **Přerov**: the lines from Hulín and Kojetín have their own tracks for the last 2 km. Not split where they meet.
- **Uherské Hradiště, Uherský Brod, Bojkovice, Zlín střed, Bystřice pod Hostýnem**: no line branches there, so no end, although some trains terminate.
- **Hulín**: the line from Kroměříž ends on the same track as the one to Valašské Meziříčí, beside the main line.

### Open ends

The next lines, of the krajs around, start at the same points.

| End                | Point                 | The line that ends there |
| ------------------ | --------------------- | ------------------------ |
| Přerov, east side  | 17.4449869,49.4471770 | from Hulín               |
| Přerov, west side  | 17.4446313,49.4469309 | from Kojetín             |
| Kojetín            | 17.3047400,49.3454021 | from Přerov              |
| Kojetín            | 17.3047672,49.3453636 | from Kroměříž            |
| Hranice na Moravě  | 17.7419799,49.5654598 | from Valašské Meziříčí   |
| Veřovice           | 18.1331269,49.5368738 | from Valašské Meziříčí   |
| Moravský Písek     | 17.3147376,48.9771342 | from Staré Město         |
| Veselí nad Moravou | 17.3824618,48.9488870 | from Kunovice            |

The lines at Přerov, Kojetín and Hranice na Moravě were made with Olomoucký kraj, those at Veřovice with Moravskoslezský.

### No routes for

- **Nemotice - Koryčany**: closed to passengers in 1980. Only its end lies in this kraj, the rest in Jihomoravský.
- **The forest railway at Rajnochovice** (300 m) and a garden railway at Březnice (130 m).
- **Excursion trains** Rožnov pod Radhoštěm, Vizovice and Vsetín - Ostravice run on lines that have their routes.

### To look at again

- **February 2027:** do trains run again between Valašské Klobouky and Horní Lideč?
- **April and June 2027:** the line Vsetín - Horní Lideč - Střelná has been closed since 16 February 2026. The timetable has the long-distance trains to Slovakia from 9 April and the local ones from 13 June. The Slovak timetable has the long-distance ones all winter, but buses replace them between Vsetín and Púchov. The region's page (https://www.idzk.cz/vyluka-280) says only "until further notice".

## Moravskoslezský kraj

EGTRE, the timetable, the atlas (maps 94 and 95), the calendar of Slezský železniční spolek and the web were gone through on 25 December 2026.

### Where lines are split

- **Bohumín [west junction]** exists already, from the curve to Chałupki. The main line ends straight across from its switch.
- **Dětmarovice, Koukolná [junction] and Závada** make a triangle. The curve that avoids Dětmarovice has had regular trains on weekdays since December 2025.
- **Karviná hlavní nádraží** is no end, as no line branches there. The split is at **Karviná-Darkov [junction]**, where the mining line with excursion trains comes beside the main line.
- **Chotěbuz**: the lines from Karviná and Havířov come together 1 km before it, so both end there.
- **Sedlnice** is a triangle with a [north junction] and a [south junction], 200 m from the station.
- **Kylešovice [junction]**: the lines to Hradec nad Moravicí and Svobodné Heřmanice part there, 1.1 km from the station.
- **Ostrava střed** splits the line Ostrava hlavní nádraží - Ostrava-Kunčice, as the excursion line to the zoo parts there.
- **Lískovec u Frýdku** splits the line Ostrava-Kunčice - Frýdek-Místek, as the siding to Sviadnov parts 600 m from it.
- **Karviná-Doly [junction]** is where the mining lines from Ostrava and Havířov meet. No split at the zoo stop, Josefova jáma-ZOO, though Sunday trains run only east of it: its place is uncertain.

### Open ends

| End               | Point                 | The line that ends there                                      |
| ----------------- | --------------------- | ------------------------------------------------------------- |
| Hranice na Moravě | 17.7419032,49.5655306 | from Suchdol nad Odrou, beside the one from Valašské Meziříčí |
| Valšov            | 17.4371578,49.9336783 | from Bruntál. The line to Olomouc goes on from here           |

Both lines were made with Olomoucký kraj.

`lab todo` for this kraj listed nine links at the time. All belonged to those lines or lay abroad, but for Albrechtice u Českého Těšína - Chotěbuz, 498 m of a second track.

### No routes for

- **Coal and works lines** without excursion trains, each with a note: Bohumín - Orlová, Paskov, Staříč, Kravaře ve Slezsku - Kobeřice, the branches to the mines, the ironworks at Třinec, Vítkovice and Kunčice.
- **The curve Polanka nad Odrou - Ostrava-Vítkovice**, which lost its last long-distance trains in 2013.
- **The siding of the Radegast brewery at Nošovice**, with excursion trains in 2018 and 2019.
- **The mine railway at Landek Park** (170 m), and a garden railway at Vřesina, which is not in the map data.
- **Christmas trains** Ostrava střed - Havířov and Vratimov, Havířov - Albrechtice, Frýdek-Místek - Frýdlant nad Ostravicí and Dobrá run on lines that have their routes.

### To look at again

- **May 2027:** the summer running days of Slezský železniční spolek (the mining lines, Bruntál - Malá Morávka) and of the Hvozdnický expres. Closing the line to Malá Morávka was proposed in 2025.
- **December 2027:** do trains run again between Opava východ, Hlučín and Chuchelná? The flood of 14 September 2024 broke the line. Do the Christmas trains to Petrovice u Karviné and Sviadnov run again?

## Olomoucký kraj

EGTRE, the timetable, the atlas (maps 94 and 95), museum track in OSM and the web were gone through on 25 December 2026.

### Where lines are split

- **Přerov** is a triangle. At **Dluhonice [junction]** the double track from Olomouc becomes four. At **Přerov [north junction]** the tracks from Přerov come beside those from Olomouc, but no switch joins them before Prosenice, 6 km on. The ends lie straight across from each other there, and one route covers all four tracks to Hranice na Moravě.
- **Bludov** is a triangle with **Sudkov [junction]** and **Chromeč [junction]**.
- **Hanušovice [junction]**: the lines to Staré Město pod Sněžníkem and Dolní Lipka part there, 1.8 km from the station and before the halt Hanušovice zastávka.
- **Olomouc hlavní nádraží**: every line has its own track to the station. The one from Senice na Hané ends on track 9, a bay at the south end, 190 m from the station's point.
- **Dzbel** is where the daily trains from Prostějov end. Only weekend trains go on to Moravská Třebová.
- **Uničov, Šternberk, Jeseník, Hlubočky-Mariánské Údolí and Drahanovice** are no ends, as no line branches there, although some trains terminate. The numbers of trains are in the notes.
- **Moravská Třebová - Dzbel** and **Rudoltice v Čechách - Zábřeh na Moravě** lie partly in Pardubický kraj, and were made whole here (agreed on 25 December 2026). Don't make them again with Pardubický.

### Open ends

| End         | Point                 | The line that ends there |
| ----------- | --------------------- | ------------------------ |
| Nezamyslice | 17.1614596,49.3357339 | from Prostějov           |
| Nezamyslice | 17.1615030,49.3356976 | from Kojetín             |

`lab todo` still lists eight links. All belong to the lines to Česká Třebová and Vyškov, and so does the track it lists at Nezamyslice, which has no note.

### No routes for

- **Mlýnický Dvůr - Štíty**: closed to passengers on 10 June 2018.
- **Velká Kraš - Vidnava**: no trains since December 2010. The track is not in the map data, so it has no note.
- **The low-level tracks Hranice na Moravě - Drahotuše**, beside the flyover. A few trains are believed to use them, but the timetable doesn't show which.
- **Freight branches and sidings**, each with a note, among them those to Stichovice, the gravel pit at Tovačov and the cement works at Hranice.

### To look at again

- **April 2027:** do the regional trains run again between Lipník nad Bečvou and Hranice na Moravě? Buses replace them from about 15 February to 25 March.
- **May 2027:** the summer running days of Kroměřížská dráha (Kojetín - Tovačov).
- **June 2027:** buses are expected in place of trains between Přerov and Nezamyslice from July, for the rebuilding of the line. The timetable doesn't show it yet. It would touch Přerov - Kojetín, already approved, as well.
- **March 2028:** the season of Mladeč - Litovel předměstí.

## Jihomoravský kraj

EGTRE, the timetable, the atlas (map 95), the calendars of SVD-JZM and Muzeum průmyslových železnic and the web were gone through on 25 December 2026. The search of OSM for museum track failed, as Overpass refused it, so the tourist track comes from the local map data.

### Where lines are split

- **Brno-Komárov [junction]**: the lines to Holubice and Brno-Slatina (a loop by Brno-Černovice) part there, 3 km from Brno hlavní nádraží. No switch joins them there, so the ends lie straight across from each other. The junction is needed, though each line has its own track into the main station: without it the path to Holubice takes the shorter way by Brno-Slatina (decided on 25 December 2026).
- **Brno-Černovice** has an [east junction] and a [north junction], the corners of a triangle with Brno-Židenice and Brno dolní nádraží. The halt itself is no end.
- **Brno-Horní Heršpice [junction]**, 0.9 km towards Střelice: the track from Brno dolní nádraží joins there, with excursion trains.
- **Brno-Židenice**: the lines to Tišnov and Skalice nad Svitavou have their own tracks for the 2.5 km they run side by side.
- **Zastávka u Brna**: the museum railway to Zbýšov starts there.
- **Kobylí na Moravě** is where the daily trains from Zaječí end. Trains to Hodonín run at weekends, with one on Fridays.
- **Bohutice, Miroslav, Velká nad Veličkou, Vyškov na Moravě, Blansko, Letovice, Sokolnice-Telnice and Křenovice horní nádraží** are no ends, as no line branches there, although some trains terminate.
- **Moravské Budějovice - Znojmo**, **Studenec - Zastávka u Brna**, **Křižanov - Tišnov** and **Svitavy - Skalice nad Svitavou** lie partly in Kraj Vysočina and Pardubický kraj, and were made whole here. Don't make them again.

### Open ends

| End                 | Point                 | The line that ends there                               |
| ------------------- | --------------------- | ------------------------------------------------------ |
| Křižanov            | 16.0804386,49.3846393 | from Tišnov                                            |
| Studenec            | 16.0696407,49.2224058 | from Zastávka u Brna                                   |
| Moravské Budějovice | 15.8092147,49.0575713 | from Znojmo                                            |
| Tišnov              | 16.4183096,49.3470896 | none yet: the track for the line from Žďár nad Sázavou |

The line Žďár nad Sázavou - Nedvědice - Tišnov has only 16 of its 56 km here, so it is left to Kraj Vysočina. It is all that `lab todo` still lists, with the long-distance links to Pardubice and Česká Třebová.

### No routes for

- **Closed to passengers**, each with a note: Boskovice - Velké Opatovice (10 June 2023), Velké Opatovice - Chornice (December 2020), Ivančice - Oslavany (December 2016, with excursion trains until 2024), Vranovice - Pohořelice (December 2008) and Čejč - Krumvíř.
- **Krumvíř - Klobouky u Brna - Uhřice u Kyjova**: the railcar of Zážitková železnice ran there in 2023. The line is privately owned and not likely to reopen, so it has only a note (decided on 25 December 2026).
- **Hodonín - Holíč nad Moravou**: closed to passengers in December 2004. Trains were diverted over it in 2023, 2024 and October 2025. None were found in 2026.
- **Rohatec - Ratíškovice**, which the atlas shows, has only its first kilometre in the map data, as a siding with a note.
- **Sidings** to the power station at Dukovany, the cement works at Mokrá and the substation at Čebín, and the yards of Brno and Břeclav, each with a note.
- **Garden railways** at Vracov (with a note) and Drásov (not in the map data).

### To look at again

- **April 2027:** the running days of 2027 at Zbýšov and to Hevlín.
- **December 2027:** do two trains a day from Praha still end at Brno dolní nádraží? Did the steam trains from there to Ivančice run again? Have trains been diverted between Hodonín and Holíč nad Moravou?

## Kraj Vysočina

EGTRE, the timetable, the atlas (maps 92, 93 and 95), museum track in OSM and the web were gone through on 25 December 2026.

### Where lines are split

- **Dolní Skrýchov [junction]** and **Kanclov [junction]**, 2 and 2.6 km from Jindřichův Hradec: the narrow-gauge lines from Obrataň and Nová Bystřice join the track of the line to Horní Cerekev there, which has a third rail as far as Kanclov. Each shared stretch is a route, and the names are the railway's own (decided on 25 December 2026).
- **Okříšky, Horní Cerekev, Kostelec u Jihlavy and Studenec**: the lines part within 1 km, so they split at the station.
- **Havlíčkův Brod**: the line to Žďárec u Skutče ends at platforms of its own, apart from the others. The link that joins it to the line to Žďár nad Sázavou has only a note.
- **Žďár nad Sázavou - Tišnov** and **Slavonice - Kostelec u Jihlavy** are one route each, although many trains cover only a part, at Nové Město na Moravě, Nedvědice, Telč and Dačice. The difference is in the note.

### Open ends

| End               | Point                 | The line that ends there                        |
| ----------------- | --------------------- | ----------------------------------------------- |
| Čáslav            | 15.3947390,49.9152637 | from Světlá nad Sázavou                         |
| Zruč nad Sázavou  | 15.1039239,49.7386197 | from Světlá nad Sázavou                         |
| Obrataň           | 14.9534616,49.4289295 | from Horní Cerekev                              |
| Jindřichův Hradec | 15.0042071,49.1551324 | the shared track from Dolní Skrýchov [junction] |

Obrataň - Tábor has only about 4 of its 24 km here, so it is left to Jihočeský kraj. It is all that `lab todo` still lists, with the long-distance link to Kolín.

### No routes for

- **Dobronín - Polná**: closed to passengers on 22 May 1982. The excursion trains that began in 2011 have stopped, as the track is in poor condition.
- **Chotěboř - Bílek**, a former military siding: railcar rides were announced for 6 June 2026 only.
- **Sázava u Žďáru**: 1 km of the old main line, where the company SAZ sometimes shows historic vehicles. No rides found.
- **Sidings** to the air base at Náměšť nad Oslavou, the power station at Dukovany and the fuel depot at Šlapanov, and the yards, each with a note.
- **Not in the map data:** the tram track of a pub at Bítovčice, whose site could not be read, and miniature railways near Žďár nad Sázavou and Bystřice nad Pernštejnem. No rides for visitors were found.

### To look at again

- **March 2027:** the operator's timetable of 2027 between Obrataň and Jindřichův Hradec. The running days are known from the national one.
- **April 2027:** do buses replace the trains between Horní Cerekev and Kostelec u Jihlavy? Closures were planned until November, but the timetable shows none.
- **June 2027:** were there rides on the siding at Chotěboř again?
- **December 2027:** the works on Slavonice - Kostelec u Jihlavy (from 2028) and Havlíčkův Brod - Hlinsko v Čechách, and the running days of Jemnice - Moravské Budějovice in 2028.

## Pardubický kraj

EGTRE, the timetable, the atlas (maps 94 and 95), museum track in OSM, the calendar of PSHŽD and the web were gone through on 25 December 2026.

### Where lines are split

- **Pardubice-Rosice nad Labem** is where trains between Pardubice and Chrudim reverse. The line to Chrudim runs beside the one to Pardubice for 1.5 km and crosses the main line without a station.
- **Pardubice centrum** is no end, as no line branches there, although local trains terminate.
- **Žleby**: all trains between Čáslav and Třemošnice reverse there, so it is a split (decided on 25 December 2026).
- **Mladějov na Moravě** splits the line to Moravská Třebová because of the narrow-gauge line to Hřebeč (decided on 25 December 2026), and **Borohrádek** and **Holice** are ends because of the excursion line between them.
- **Own tracks beside another line, so no split where they part:** Česká Třebová to Svitavy and Třebovice v Čechách (4 km), Přelouč - Heřmanův Městec (3 km, with a platform of its own at Valy u Přelouče), Choceň - Litomyšl (2 km), Lichkov - Dolní Lipka (2 km).
- **Žďárec u Skutče - Svitavy** and **Choceň - Litomyšl** are one route each, although many trains cover only a part. The difference is in the note.
- **Kolín - Přelouč**, **Pardubice-Rosice nad Labem - Hradec Králové**, **Borohrádek - Choceň** and **Doudleby nad Orlicí - Letohrad** lie partly in the kraje around, and were made whole here. Don't make them again.

### Open ends

| End                           | Point                 | The line that ends there |
| ----------------------------- | --------------------- | ------------------------ |
| Kolín                         | 15.2143633,50.0252974 | from Přelouč             |
| Žleby                         | 15.4774532,49.8902963 | from Třemošnice          |
| Hradec Králové hlavní nádraží | 15.8100826,50.2145444 | from Pardubice-Rosice    |
| Borohrádek                    | 16.0856610,50.0971441 | from Choceň              |
| Doudleby nad Orlicí           | 16.2588773,50.1093401 | from Letohrad            |

Čáslav - Žleby lies wholly in Středočeský kraj, and is left to it. It starts on the branch line's own track at Čáslav, 15.3962282,49.9153717, not at the main line's. `lab todo` still lists four links, all of them on the way to Praha or in the station at Kolín.

### No routes for

- **The goods lines and the yard at Česká Třebová**: a few long-distance trains were diverted over them on single nights in 2025 and, as announced, in January 2026. No next ones are published. A note only (decided on 25 December 2026). The staff train and the shuttles to the depot on open days run there too.
- **Heřmanův Městec - Prachovice**: regular trains ended on 27 September 2020, excursion trains last ran in August 2024.
- **Moravský Karlov - Mlýnický Dvůr**: the weekend trains ended in December 2024.
- **The museum track at Žamberk** (about 500 m, on event days) and **the sugar factory siding at Slatiňany**, with rides on a day in 2024 and in 2025.
- **Sidings** of the works at Semtín, Chvaletice, Opatovice nad Labem and elsewhere, and the mountain coaster at Dolní Morava, each with a note.
- **Excursion trains** Pardubice - Hlinsko, Skuteč, Hrochův Týnec and Hořice run on lines that have their routes, or get them with Královéhradecký kraj.

### To look at again

- **March 2027:** does the electrification of Rudoltice v Čechách - Lanškroun, planned until November 2027, stop the trains?
- **April and May 2027:** the running days of the railway at Mladějov, and the excursions of PSHŽD to Borohrádek.
- **December 2027:** the doubling of Týniště nad Orlicí - Choceň, planned until December 2030. The rebuilding of Česká Třebová, planned until 2031: are trains diverted over the goods lines again?

## Královéhradecký kraj

EGTRE, the timetable, the atlas (maps 92 and 94), museum track in OSM, the calendars of PSHŽD, Kolej-klub and Výtopna Jaroměř and the web were gone through on 25 December 2026.

### Where lines are split

- **Trutnov-Poříčí**: no train stops there, but the trains to Královec reverse there (confirmed by the admin on 25 December 2026). The lines to Starkoč and to Královec part there, and a short route from Trutnov střed is shared by both.
- **Trutnov střed** is where the line to Teplice nad Metují leaves.
- **Václavice**: trains between Starkoč and Náchod reverse there. **Meziměstí**: so do those between Teplice nad Metují and Broumov. The curve that would save it has no trains, only a note.
- **Hněvčeves** and **Smiřice** are ends because of the excursion line between them.
- **Kopidlno [junction]**, 1.4 km from the station: the lines from Nymburk and Dolní Bousov join one track there. `lab check` lists the split at Kopidlno itself as one for nothing, until the line from Nymburk is made.
- **Mladějov v Čechách** and **Lomnice nad Popelkou** are ends because the tags change there: only seasonal trains run between them, by Libuň.
- **Own tracks beside another line, so no split where they part:** Městec Králové - Chlumec nad Cidlinou (2.6 km, beside the line from Velký Osek), Týniště nad Orlicí - Opočno (2.4 km), Jičín - Ostroměř (1.4 km), Hněvčeves - Smiřice (2 km).
- **Náchod, Hronov, Rychnov nad Kněžnou and Adršpach** are no ends, as no line branches there, although many trains terminate. The numbers of trains are in the notes.

### Open ends

Lines mostly in another kraj are left to it: Velký Osek - Chlumec nad Cidlinou and Nymburk - Kopidlno to Středočeský, the lines to Turnov and those north and west of Stará Paka to Liberecký. `lab todo` still lists 25 links and four pieces of track, all of them on these.

| End                    | Point                 | The line that ends there       |
| ---------------------- | --------------------- | ------------------------------ |
| Chlumec nad Cidlinou   | 15.4575041,50.1634227 | from Hradec Králové            |
| Kopidlno [junction]    | 15.2409308,50.3317520 | from Kopidlno and Dolní Bousov |
| Dolní Bousov           | 15.1321255,50.4416858 | from Mladějov v Čechách        |
| Dolní Bousov           | 15.1320919,50.4416470 | from Kopidlno                  |
| Libuň                  | 15.3035825,50.4898640 | from Lomnice nad Popelkou      |
| Lomnice nad Popelkou   | 15.3740899,50.5268382 | from Libuň                     |
| Stará Paka             | 15.4866366,50.5160184 | from Ostroměř                  |
| Stará Paka             | 15.4866915,50.5163423 | from Jaroměř                   |
| Martinice v Krkonoších | 15.5404743,50.5807706 | from Kunčice nad Labem         |

### No routes for

- **Broumov - Otovice zastávka**: regular trains ended in December 2005, and Správa železnic wants to take the line out of use.
- **Městec Králové - Křinec**: regular trains ended in December 2022. It lies in Středočeský kraj, and is left to it.
- **The curve Plačická spojka** between Opatovice nad Labem-Pohřebačka and Praskačka: one excursion train was diverted over it in 2025.
- **Sidings** to the power station at Trutnov-Poříčí, the military depot near Bolehošť, the quarry at Střeleč, the sugar factory at České Meziříčí and elsewhere, and the garden railway at Bažov, each with a note.
- **Dětská železnice at Hradec Králové**, a miniature railway in a park. Its track is not in the map data, so it has no note.

### To look at again

- **May 2027:** the running days of the railway at Žacléř and of the excursions Hněvčeves - Smiřice.
- **2029 to 2032:** the rebuilding of Náchod - Meziměstí.

## Liberecký kraj

EGTRE, the timetable, the atlas (maps 92 and 94), museum track in OSM, the calendar of Zubačka and the web were gone through on 25 December 2026.

### Where lines are split

- **Žizníkov**, the triangle south-east of Česká Lípa, has a junction at each corner: [west junction], [north junction] and [south junction]. The tracks run side by side for 3.3 km to Česká Lípa, 1 km towards Liberec and 2 km to Srní u České Lípy, and one route covers them on each (decided on 25 December 2026). Only the north one lies on a switch. Elsewhere the ends lie straight across from each other. The curve has a train on summer weekends.
- **Česká Lípa hlavní nádraží** is the end of the other lines there. **Srní u České Lípy** is no end, as no line branches there.
- **Liberec** is the end of all its lines. Those from Hrádek nad Nisou and Raspenava have their own tracks for 2.8 km. **Liberec [junction]** is the switch where the siding to Babylon leaves the line to Česká Lípa. The siding is a Special route, up to the end of the track (decided on 25 December 2026).
- **Crossings that can't be avoided:** the line from Turnov passes over the one from Česká Lípa, and the siding to Babylon crosses the line to Jablonec nad Nisou.
- **Raspenava, Frýdlant v Čechách, Smržovka, Tanvald, Turnov, Železný Brod** and **Ústí u Staré Paky** are ends because lines branch there. Fast trains don't stop at Ústí u Staré Paky.
- **Nové Město pod Smrkem** and **Jablonec nad Jizerou** are ends because daily trains end there, and only weekend trains go on.
- **Hrádek nad Nisou** and **Harrachov** are where the approved lines from Germany and Poland end.
- **Own tracks beside another line, so no split where they part:** Železný Brod - Tanvald (2.5 km), Stará Paka - Martinice v Krkonoších (2.4 km).
- **Jablonec nad Nisou, Nový Bor, Svor, Jilemnice, Kořenov and Desná** are no ends, as no line branches there.

### Open ends

Lines mostly in another kraj are left to it: Česká Lípa - Lovosice, Jedlová - Rybniště and Česká Kamenice - Jedlová to Ústecký, Bakov nad Jizerou - Turnov to Středočeský. `lab todo` still lists 11 links and four pieces of track, all of them on these. Žizníkov [south junction] - Bakov nad Jizerou was made here, as more than half of it lies in this kraj.

| End                       | Point                 | The line that ends there                 |
| ------------------------- | --------------------- | ---------------------------------------- |
| Benešov nad Ploučnicí     | 14.3053782,50.7383819 | from Česká Lípa                          |
| Česká Lípa hlavní nádraží | 14.5327552,50.6769247 | none yet: the track of the Lovosice line |
| Jedlová                   | 14.5704053,50.8427674 | from Česká Lípa                          |
| Jedlová                   | 14.5702881,50.8427703 | none yet: the track from Česká Kamenice  |
| Česká Kamenice            | 14.4139201,50.7957369 | from Kamenický Šenov                     |
| Bakov nad Jizerou         | 14.9227536,50.4721866 | from Žizníkov [south junction]           |
| Turnov                    | 15.1388783,50.5871025 | from Liberec and Železný Brod            |

The note on the yard at Česká Lípa reaches 800 m, so it hides the first of the Lovosice line from `lab todo`.

### No routes for

- **Černousy - Zawidów**: a test train on 8 February 2024, and no trains since. The region wants to extend trains there.
- **The third side of the triangle at Liberec-Rochlice**, between the lines to Česká Lípa and Jablonec nad Nisou.
- **Sidings** at Noviny pod Ralskem (DIAMO) and to the old station of Mimoň, each with a note.
- **Museum track:** the mine railway at Kořenov (about 0.25 km), the narrow gauge in the old depot at Turnov, and the remains of the 750 mm railway Frýdlant - Heřmanice at Frýdlant and Dětřichov, each with a note.

### To look at again

- **May 2027:** the steam trains Martinice v Krkonoších - Rokytnice nad Jizerou. The timetable has nine days in 2027.
- **October 2027:** did trains run to Babylon in Liberec?
- **December 2027:** the train over the curve at Žizníkov, the season of Kamenický Šenov, and trains to Zawidów. EGTRE expects works that straighten Česká Lípa - Mimoň, from 2027 at the earliest.

## Ústecký kraj

EGTRE, the timetable, the atlas (map 92), museum track in the local OSM extract (Overpass refused) and the web were gone through on 25 December 2026.

### Where lines are split

- **Triangles and their corners:** Postoloprty has a [north junction] and an [east junction], and Louny město a [junction] where the lines to Postoloprty and Rakovník part. The curve between the two junctions at Postoloprty has one train a day, on weekdays.
- **Most** splits all four lines there (decided on 25 December 2026). Those to Louka u Litvínova and Obrnice have tracks of their own beside the main line, for 2.5 and 1.3 km, so they need no [junction] where they leave it. **Obrnice [junction]** is where the lines to Čížkovice, Louny and Postoloprty part.
- **Trmice [junction]**: the lines from Řetenice and Úpořiny meet there, west of Ústí nad Labem západ.
- **Straškov [junction]**: the lines to Roudnice nad Labem and Vraňany share 1.2 km east of the station.
- **Jirkov zastávka [junction]** is where the branch to Jirkov leaves.
- **Osek město, Mikulášovice dolní nádraží** and **Panský** are ends because the trains beyond run on other days. **Krupka město, Chotiměř** and **Poláky** are where trains end.
- **Kadaň předměstí - Poláky** is inactive. 1.3 km of it, with the bridge over the Ohře, are missing on the map since OSM tagged them as disused on 19 December 2026. The route follows that disused track.
- **Kadaň-Prunéřov**: the line from Chomutov goes on to Karlovy Vary from its own point. The one to Kadaň předměstí starts on the next track.
- **Teplice v Čechách, Litvínov město, Litvínov-Záluží, Žatec západ, Kadaň** and **Hněvice** are no ends, as no line branches there with passenger trains.
- **Crossings that can't be avoided:** the lines at Úpořiny, the flyover at Ústí nad Labem hlavní nádraží, the Lovosice line at Česká Lípa, and the port line to Děčín-Loubí, which passes twice under the line to Děčín-Prostřední Žleb. The lines from Louka u Litvínova and from Lovosice change sides over a few metres of shared track.
- **Moldava v Krušných horách**: trains reverse at Dubí, and those from Děčín to Krupka město at Děčín, both intended.

### Open ends

Lines mostly in another kraj are left to it: Kadaň-Prunéřov - Karlovy Vary to Karlovarský, those from Blatno u Jesenice to Plzeň, Rakovník and Bečov nad Teplou to the krajs beyond, Vraňany - Kralupy nad Vltavou and Straškov - Zlonice to Středočeský. `lab todo` lists these, and Kadaň předměstí - Želina, as the timetable still has its trains and the track is missing on the map.

| End               | Point                 | The line that ends there                   |
| ----------------- | --------------------- | ------------------------------------------ |
| Vraňany           | 14.3715388,50.3351027 | from Roudnice nad Labem                    |
| Mělník            | 14.4924300,50.3530197 | from Ústí nad Labem-Střekov                |
| Zlonice           | 14.0783143,50.2849463 | from Louny                                 |
| Rakovník          | 13.7361474,50.0991154 | from Louny město, on the northern platform |
| Lužná u Rakovníka | 13.7703126,50.1449194 | from Krupá                                 |
| Blatno u Jesenice | 13.3899118,50.1000342 | from Kaštice                               |

Kadaň-Prunéřov - Karlovy Vary and Blatno u Jesenice - Bečov nad Teplou were made with Karlovarský kraj.

The line Krupá - Kolešovice leaves Žatec - Lužná u Rakovníka at Krupá (13.7229395,50.1697066), which is split there. It lies wholly in Středočeský kraj and is left to it, starting on the next track. Its excursion trains run from Rakovník, four each way on 14 days from 1 January to 20 November 2027.

The line Straškov - Zlonice leaves Straškov to the west. It has one train each way on 76 days, from 6 March to 31 October 2027.

### No routes for

- **Krupka město - Jeníkov-Oldřichov**: out of use. In 2026 the ministry's commission refused its repair as too costly, and the costs are being worked out again.
- **Chotiměř - Radejčín**: broken by a landslide in June 2013. The works were put off until after 2032.
- **Zubrnice-Týniště - Lovečkovice**: the museum has rebuilt 1.7 km. Occasional trains are to run once the paperwork is done.
- **Curves and avoiding lines without booked trains:** Ústí nad Labem jih - západ, the flyover to Hrbovice, Obrnice - Želenice nad Bílinou, Třebušice - Most-Kopisty, Žatec západ - Chomutov, Kadaň-Prunéřov - Žatec, Louny město, Velké Žernoseky - Žalhostice, and the loop behind the depot at Děčín.
- **The tracks west of the depot at Most-Kopisty:** the timetable sends the first train to Moldava over them, but in four tries between 2022 and 2025 it kept to the normal line. They lie beside the route Louka u Litvínova - Most, whose note names them.
- **Mine, power station and works lines** around Třebušice, Počerady, Tušimice, Ledvice and Záluží. No excursions over them were found.
- **Small railways:** the 600 mm ones in the mining museum at Kopisty (0.4 km) and at the Velichov estate near Velké Březno (0.4 km), and narrow-gauge track in an industrial site at Chomutov.

### To look at again

- **March 2027:** the season of the museum railway to Zubrnice, and whether trains run on beyond it.
- **August 2027:** the pump trolley championship in the port of Děčín-Loubí and its trains.
- **October 2027:** excursions Rumburk - Ebersbach (Sachsen).
- **December 2027:** the tourist lines' next season, the train over the curve at Postoloprty, and Velké Březno - Děčín východ, whose trains ended on 12 December 2026. It is split at Děčín východ [junction] since 30 December 2026, where the line to the lower station parts (inactive, Special, "Diversions").
- **From 2027:** Litoměřice - Ústí nad Labem-Střekov is being upgraded until June 2030, and Chomutov station is to move, not before 2028.

## Karlovarský kraj

EGTRE, the timetable, the atlas (map 92), museum track in the local OSM extract and the web were gone through on 25 December 2026. Five of the routes start in Germany and are in `DE.json`.

### Where lines are split

- **Stará Role [junction]** is where the lines to Chodov and Nová Role part, **Chodov [junction]** where the line that avoids Chodov joins.
- **The line that avoids Chodov** (Nové Sedlo u Lokte - Chodov [junction]) has two or three trains a day, at weekends alone.
- **Chodov - Nová Role** has two trains a day on weekdays, which reverse west of Chodov, as intended.
- **Bečov nad Teplou [junction]**: the lines to Mariánské Lázně and Protivec run side by side for 3.3 km, each on its own track. One route covers both and goes on to Krásný Jez, as no line branches at the station itself.
- **Nový Drahov** is an end because of the narrow-gauge railway from Soos (decided on 25 December 2026).
- **Aš město** is an end because the trains beyond it to Hranice v Čechách run at weekends alone.
- **At the border** the ends are the last stops on each side: Potůčky, Kraslice-Pod vlekem, Plesná, Aš and Pomezí nad Ohří, with Johanngeorgenstadt, Klingenthal, Bad Brambach, Selb-Plößberg and Schirnding.
- **Klášterec nad Ohří, Karlovy Vary dolní nádraží, Nejdek** and **Žlutice** are no ends, as no line branches there, though many trains terminate.
- **A crossing that can't be avoided:** the line from Krásný Jez and the one to Dalovice, east of Karlovy Vary.

### Open ends

Mariánské Lázně - Planá u Mariánských Lázní lies mostly in Plzeňský kraj and is left to it. `lab todo` lists its two links and its track.

| End             | Point                 | The line that ends there |
| --------------- | --------------------- | ------------------------ |
| Mariánské Lázně | 12.6944820,49.9568896 | from Cheb                |

The line from Protivec goes on to Rakovník from Blatno u Jesenice, on one track (13.3898551,50.1000079).

### No routes for

- **Vojkovice nad Ohří - Kyselka**: a freight siding. Excursion trains ran in 2019 and 2023, and one was announced for 25 July 2026. A note alone until more of them run (decided on 25 December 2026).
- **Tršnice - Františkovy Lázně**: closed to passengers on 9 December 2012.
- **Loket - Loket předměstí**: no trains since December 2024. The rails on to Horní Slavkov were removed in 2025, and OSM has no track beyond Loket.
- **Coal and works lines** around Vřesová, Nové Sedlo u Lokte, Sokolov and Citice. No excursions over them were found.
- **Small railways:** the mine railway in the museum at Krásno (about 0.5 km), the former peat railway at Františkovy Lázně (0.7 km), and pieces of narrow-gauge track in the military area Hradiště.

### To look at again

- **May 2027:** the running days of the Kateřina railway at Soos.
- **October 2027:** did more excursions run to Kyselka, and did the one of 25 July 2026? Then it may get a route.
- **December 2027:** whether the summer trains to Bochov, back on trial since June 2026, stay in the timetable, and the seasons of Horní Slavkov-Kounice and of the line that avoids Chodov.

## Praha and Středočeský kraj

`data/areas/CZ-10-20.geojson` is both borders joined. The area has about 3,100 km of track, several times Karlovarský kraj, so it is made in three parts: the west (Rakovník, Kladno, Beroun, Příbram) up to the edge of Praha, then Praha, then the east and south. The west was made on 25 December 2026, and so was Praha.

### Where lines are split in the west

- **Rakovník [junction]** is where the lines to Blatno u Jesenice and Kralovice u Rakovníka part, 1.3 km west of the station. The line to Louny has its own track beside it.
- **Hostivice [junction]** is where the lines to Kladno, Rudná u Prahy and Noutonice leave one track, within 40 m of each other.
- **Březnice [junction]** is where the line to Rožmitál pod Třemšínem parts from the one to Příbram.
- **Noutonice** is an end because trains beyond it to Podlešín run at weekends alone.
- **Liteň** is an end because nearly twice as many trains run between it and Zadní Třebaň on weekdays. The path search would also send the whole line Lochovice - Zadní Třebaň round by Beroun, as it charges for every switch on the branch, and a route keeps no via points.
- **Kralupy nad Vltavou předměstí** is an end because the line to Velvary branches off 0.2 km west of it. At Kralupy nad Vltavou the lines from Kladno and from Slaný have a track each.
- **Nučice** is an end because of the excursion line to Lomy Mořina. The Mořina trains reverse in a yard west of Nučice, and their line then crosses the one from Beroun, which can't be avoided.
- **Hořovice, Příbram, Slaný, Kladno-Ostrovec** and **Kladno-Dubí** are no ends, as no line with passenger trains branches there. Rokycany and Kralovice u Rakovníka lie in Plzeňský kraj, but their lines were made whole.

### Open ends in the west

| End                          | Point                 | The line that ends there |
| ---------------------------- | --------------------- | ------------------------ |
| Kralupy nad Vltavou          | 14.3134087,50.2385412 | from Vraňany             |
| Kralupy nad Vltavou          | 14.3132874,50.2383247 | from Slaný and Velvary   |
| Kralupy nad Vltavou          | 14.3132403,50.2382405 | from Kladno              |
| Hostivice                    | 14.2583673,50.0840967 | from the junction        |
| Rudná u Prahy                | 14.2426639,50.0393529 | from Beroun              |
| Rudná u Prahy                | 14.2426556,50.0393972 | from Hostivice           |
| Zadní Třebaň                 | 14.2026099,49.9187574 | from Beroun              |
| Zadní Třebaň                 | 14.2026379,49.9186338 | from Liteň               |
| Březnice (Jihočeský kraj)    | 13.9640234,49.5583566 | from Příbram             |
| Rokycany (Plzeňský kraj)     | 13.5918640,49.7401620 | from Zdice               |
| Blatno u Jesenice (Plzeňský) | 13.3898551,50.1000079 | from Rakovník            |

The line from Liteň comes in at Zadní Třebaň from the Praha side.

### No routes for in the west

- **Kladno-Dubí - Mayrau** and **Beroun - Čertovy schody**: sidings with excursions on dates found in 2025 alone, so a note each (decided on 25 December 2026). The quarry at Čertovy schody no longer allows trains.
- **Museum railways under 1 km:** Mayrau (580 and 800 mm), the 800 mm loop at Lužná u Rakovníka, the mine railways at Chrustenice and Příbram, and short pieces at Zlonice and Lešetice.
- **Yards and sidings** of Kladno, Vinařice, Kamenné Žehrovice, Příbram, Rakovník, Králův Dvůr and other places. No excursions over them were found.

### To look at again in the west

- **April and May 2027:** whether Vraňany - Lužec nad Vltavou has trains in 2027, the running days to Lomy Mořina, and the season of Solvayovy lomy.
- **During 2027:** whether excursions run to Mayrau and to Čertovy schody again. Then they may get routes.
- **December 2027:** the seasons of Zlonice - Straškov, Krupá - Kolešovice and Rožmitál pod Třemšínem, whether trains run on from Kralovice u Rakovníka to Mariánská Týnice, and whether works stop the trains between Kladno and Hostivice.

### Where lines are split in Praha

EGTRE, the timetable, the atlas (map 92), museum track in the local OSM extract and the web were gone through on 25 December 2026.

- **Praha-Vítkov [junction]** is on the line from Praha Masarykovo nádraží alone, on the switch where the ways to Praha-Libeň and Praha-Balabenka [south junction] part. The lines from Praha hlavní nádraží run past on tracks of their own, one pair to each, with no switch to the others, so they have a route each and don't split there (decided on 25 December 2026).
- **Praha-Balabenka** has two junctions, 0.6 km apart, each on its switch: at the [south junction] the ways to Praha-Holešovice and Praha-Vysočany part, and at the [north junction] the curve from Praha-Libeň joins the Holešovice line. The curve runs past the south junction on its own tracks.
- **Praha Masarykovo nádraží** has a [north junction] at the south end of the Negrelli viaduct and an [east junction] at the former halt Praha-Hrabovka. The curve between them has one train a day.
- **Praha-Stromovka [junction]** is where the ways to Praha-Holešovice and Praha-Bubny part.
- **Praha-Malešice [junction]** is where the ways to Praha-Libeň and Praha-Běchovice part. The lines to Praha-Zahradní Město and Praha-Hostivař run side by side for 2.4 km south of it, on tracks of their own, so there is no junction where they part.
- **Praha-Vyšehrad [junction]** is the switch where the curve to Praha-Vršovice leaves the main line.
- **Stations close to where lines part, so they are ends:** Praha-Velká Chuchle, Praha-Krč, Praha-Kačerov, Praha-Eden, Praha-Zahradní Město, Praha-Hostivař, Praha-Běchovice and Praha-Rajská zahrada.
- **Praha-Michle autovlak** splits the way through the depot Praha jih, which is a loop.
- **Praha-Vysočany** is an end because the excursion line from Praha-Libeň ends there, on its own track all the way. Valenta Rail's trains reverse there.
- **Praha-Holešovice, Praha-Čakovice, Praha-Radotín, Říčany** and **Strančice** are no ends, as no line with passenger trains branches there.
- **Own tracks into Praha-Smíchov:** the lines from Rudná u Prahy and Hostivice, for 2 km beside the main line.
- **Crossings that can't be avoided:** the flyovers north of Praha-Velká Chuchle, at Praha-Balabenka and east of Praha-Zahradní Město.
- **Praha-Velká Chuchle - Praha-Krč** is Regular, as the fast trains to Plzeň are diverted over it for several years.
- **The car train at Praha-Michle autovlak** doesn't count as a passenger train. The two routes there are for Valenta Rail's excursions.

### Open ends around Praha

| End        | Point                 | The line that ends there                      |
| ---------- | --------------------- | --------------------------------------------- |
| Čelákovice | 14.7545269,50.1582076 | from Praha-Rajská zahrada                     |
| Neratovice | 14.5174750,50.2627152 | from Praha-Rajská zahrada                     |
| Poříčany   | 14.9221553,50.1111279 | from Praha-Běchovice                          |
| Čerčany    | 14.7016432,49.8504085 | from Praha-Hostivař                           |
| Skochovice | 14.3762345,49.9247108 | from Praha-Krč, the way to Čerčany and Dobříš |

All of them have been carried on from with the east and south.

### No routes for in Praha

- **Praha-Čakovice - Praha-Čakovice zámecký park**: a new station with one test train so far, on 5 September 2025.
- **Yards, depots and sidings** at Praha-Hostivař, Libeň, Malešice, Radotín, Zličín, Uhříněves, Eden, Vršovice and Praha jih. No excursions over them were found.
- **Further tunnels** under Vinohrady, beside the line to Praha-Vršovice.
- **Strančice - Velké Popovice**: a branch to a brewery, which said in August 2025 that its summer train no longer runs. The last trains ran on its open day of 7 June 2025, so it has a note (decided on 25 December 2026).

### To look at again in Praha

- **June 2027:** whether trains run to Velké Popovice on the brewery's open day. Nothing was found for 2026. A route there would split Praha-Hostivař - Čerčany at Strančice.
- **September 2027:** whether all trains run to Praha Masarykovo nádraží again. Until 31 August many end at Praha-Bubny.
- **December 2027:** Valenta Rail's excursions, trains to Praha-Čakovice zámecký park, works between Praha-Bubny and Hostivice, and whether the fast trains to Plzeň still avoid Praha-Smíchov.

### What the preparation showed

- **Links listed as suspicious that are right:** the reversals at Kutná Hora, Neratovice and Mladá Boleslav, which EGTRE names.
- **Krupá - Lužná u Rakovníka** stays listed: the Kolešovice trains change tracks at Lužná, and one point can't serve both sides.

## Středočeský kraj, the east and south

48 routes, all approved. Two of the earlier ones were changed with them: Skochovice - Praha-Krč, which ended at Vrané nad Vltavou, and Kolín - Přelouč, which ended on the wrong side of the yard. EGTRE, the timetable, the atlas (map 92), museum track in the local OSM extract and the web were gone through on that day.

### Where lines are split

- **Velký Osek** has two ways to Chlumec nad Cidlinou. The local trains from Kolín leave the station northwards. The fast ones from Praha take a loop south of it. They come together at Kanín [junction]. **Velký Osek [junction]** is 1 km south of the station, just before the loop turns away from the line to Kolín. The loop starts on its own track, 5 m beside the point of the other two routes (moved there by the admin on 25 December 2026). The way back through the station is shorter than the loop, and the path takes the loop only because the other way is another route's track. So check the loop after changing any route there.
- **Nymburk město** splits Poříčany - Nymburk because of the curve to Veleliby. The curve has an inactive route, as a seasonal train used it until 1 November 2026 (decided on 25 December 2026).
- **Nymburk - Veleliby** is one route, though each of the lines beyond has a track of its own there.
- **Bakov nad Jizerou město, Ledečko** and **Skochovice** are ends, as the lines part 1.0, 1.3 and 0.4 km beyond them.
- **No split** at Bošice, Bečváry and Křinec (the branches have no trains), or at Mšeno, Brandýs nad Labem, Kutná Hora město, Mladá Boleslav město and Čisovice, where trains only terminate.
- **Reversals:** Neratovice - Čelákovice at Neratovice, Mělník - Mladá Boleslav at Mladá Boleslav, Zruč nad Sázavou - Kutná Hora 0.5 km south of Kutná Hora hlavní nádraží. Between Čáslav - Žleby and Žleby - Třemošnice trains reverse at Žleby.
- **Čerčany - Ledečko** starts at a dead end of its own platform track, which isn't joined to the line from Týnec nad Sázavou. A start on any other track goes round by Praha.
- **Kolín:** the lines to Kutná Hora and from Velký Osek run north of the yard, on one pair of tracks. The pair south of it is the line to Přelouč, where Pečky - Kolín ends as well (decided on 25 December 2026).
- **Olbramovice - Tábor** is made whole, though Tábor is in Jihočeský kraj.
- **Crossings that can't be avoided:** the flyover south of Všetaty, and the lines to Bakov nad Jizerou and Dolní Bousov at Mladá Boleslav.

### Open ends for the next kraje

| End   | Point                 | The line that ends there |
| ----- | --------------------- | ------------------------ |
| Tábor | 14.6770055,49.4142401 | from Olbramovice         |

Left to Jihočeský kraj, though they start in Středočeský: Březnice - Bělčice - Strakonice and Březnice - Mirovice - Písek.

### No routes for

- **Čáslav - Chotusice air base**: a military branch with shuttle trains to an open day every other year, last in 2025. A note is enough (decided on 25 December 2026).
- **Bošice - Zásmuky - Bečváry**, without trains since June 2021, and **Křinec - Městec Králové**, since December 2022. No excursions were found.
- **The test centre at Velim**: no open day or trains for the public were found.
- **Yards and sidings**, the larger ones at Nymburk, Neratovice, Chvatěruby, Kolín, Mělník, Mladá Boleslav, Dobrovice and Kutná Hora. They were not searched for by name.
- **Garden railways** at Benešov u Prahy and Kutná Hora.

### To look at again

- **May 2027:** whether the open day at the air base of Čáslav has trains.
- **June 2027:** the season of Vlašim - Trhový Štěpánov. The timetable has only the trains of New Year's Eve 2026.
- **December 2027:** whether weekday trains to Dobříš end, whether the train to Jičín runs over Nymburk město - Veleliby again, and the date of the train to Mochov.

## Plzeňský kraj

33 routes, all approved, one of which starts in Germany and is in `DE.json`. EGTRE, the timetable, the atlas (maps 92 and 93), OSM's museum track and the web were gone through on 25 December 2026.

### Where lines are split

- **Plzeň hlavní nádraží** is an end for all six lines. Those to Cheb and Domažlice have two tracks each until they part, 1.3 km beyond Plzeň-Jižní Předměstí, so there is no split there. The Klatovy line ends on the northern side, with the one to Žatec, the Domažlice line in the middle, with the one to Rokycany, and the Cheb line on the southern side, with the one to České Budějovice.
- **Staňkov [junction]** is where the line to Poběžovice parts, 2.5 km from the station. Staňkov itself is no end.
- **Havlovice [junction]** is where the lines to Furth im Wald and Bor part. The halt lies 0.25 km beyond it, on the line to Bor.
- **Stupno**: trains to Radnice reverse there, so the line is two routes. Many trains reverse at Ejpovice too.
- **Bor** and **Svojšín** are ends because of the line between them, which has one tourist train each way on summer Saturdays. It is in the national timetable, so the route is Regular (decided on 25 December 2026).
- **At the border** the ends are Česká Kubice and Furth im Wald. At Železná Ruda-Alžbětín the station itself lies on the border.
- **Příkosice, Přeštice, Stod, Nýrsko, Sušice, Plasy, Žihle, Bělá nad Radbuzou** and **Horšovský Týn** are no ends, as no line branches there, though many trains terminate at some of them.
- **Crossings that can't be avoided:** the Klatovy line and those to Cheb and Domažlice at Plzeň, and the two lines at Tachov, which have a track each for 0.8 km.

### Open ends

| End                   | Point                 | The line that ends there |
| --------------------- | --------------------- | ------------------------ |
| Horažďovice předměstí | 13.7389654,49.3314359 | from Nepomuk             |
| Horažďovice předměstí | 13.7388604,49.3312811 | from Klatovy             |
| Blatná                | 13.8725577,49.4309186 | from Nepomuk             |

Horažďovice předměstí - Strakonice lies mostly in Jihočeský kraj and is left to it. `lab todo` lists its two links and its track.

### No routes for

- **Plzenecká železnice** at Starý Plzenec, a 600 mm museum railway of 0.4 km, and the mine train of the open-air museum at **Stříbro**, 0.3 km.
- **Nýřany - Tlučná**: a siding with historic steam trains on 31 August 2025 alone.
- **Nýřany Dioss - Nýřany**: a works railway of 3.2 km with historic trains at the festivals of 2016 and 2025. A note is enough (decided on 25 December 2026).
- **Mladotice - Kralovice**: out of use. No news of a reopening was found.
- **The curve that avoids Plzeň hlavní nádraží**, between the lines to České Budějovice and Rokycany: no trains in the timetable.
- **Yards and sidings**, the larger ones at Plzeň, Hrádek u Rokycan, Kaznějov, Chotěšov and Domažlice. They were not searched for by name.

### To look at again

- **15 May 2027:** whether the trains cross the border to Furth im Wald again. The timetable has none from 1 April to 14 May 2027, and no announcement was found.
- **October 2027:** whether historic trains ran to Nýřany Dioss, and to Tlučná.
- **December 2027:** the season of the Saturday train between Bor and Svojšín, and whether the rebuilding of the lines to Domažlice and Heřmanova Huť, or the electrification to Železná Ruda, stops the trains.

## Jihočeský kraj

36 routes, all approved. EGTRE, the timetable, the atlas (map 93), museum track in OSM, the steam programme of České dráhy and the web were gone through on 25 December 2026.

### Where lines are split

- **České Budějovice [north junction]** is the switch at Nemanice where the lines to Číčenice and Veselí nad Lužnicí part, 3.4 km from the station and 1.1 km beyond České Budějovice severní zastávka. **České Budějovice [south junction]** is the switch where the lines to Rybník and Český Krumlov part, 3.7 km from the station and 0.8 km beyond České Budějovice jižní zastávka. The ways themselves part 1.3 km beyond each of the two halts, so neither halt is an end. One route covers each shared stretch.
- **The line to České Velenice** has its own track out of České Budějovice, so it has no [junction].
- **Dívčice** and **Číčenice** are ends because of the excursion lines to Netolice and Týn nad Vltavou, and **Temelín** because of the siding to the power station.
- **Jaderná elektrárna Temelín** is the end of the siding's route, where the tracks of the handover yard Křtěnov spread. It is named after the destination, not as a [junction] (decided on 25 December 2026). The trains go somewhat further. The siding stays a Special route, though its excursions are years apart (decided on 25 December 2026).
- **Putim, Volary** and **Tábor**: the lines run side by side on tracks of their own for the last 1.4 to 2.1 km, so there is no [junction].
- **Kanclov [junction]** is where the line to Nová Bystřice starts. See Kraj Vysočina.
- **Vimperk, Prachatice, Český Krumlov, Milevsko, Kaplice** and **Borovany** are no ends, as no line branches there, though trains terminate at them.

### No routes for

- **Hluboká nad Vltavou - Hrdějovice**, the curve that avoids České Budějovice: one excursion train, announced for 16 August 2026.
- **Pošumavská jižní dráha** at Nové Údolí, 0.1 km to the border at Haidmühle, and the garden railway at **Dačice**, 0.3 km.
- **The mine train of the graphite mine at Český Krumlov**: 1.2 km on a guided tour, almost all of it missing in OSM.
- **Yards and sidings**, the larger ones at České Budějovice, České Velenice, Temelín, Dívčice, Milevsko and the airfield at Bechyně. They were not searched for by name.

### To look at again

- **March 2027:** the operator's timetable for Nová Bystřice and Obrataň, with the days of the steam trains.
- **April 2027:** whether the trip to the Temelín power station on 10 April takes place.
- **December 2027:** the excursions to Týn nad Vltavou and Netolice, and an excursion over the curve at České Budějovice in a second year.
