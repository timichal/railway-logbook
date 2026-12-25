# Czechia

Read with `README.md` and `BRIEF.md`. EGTRE's three pages on Czechia are in `data/egtre/pages/`.

Made kraj by kraj, starting with Zlínský and then Moravskoslezský (decided on 25 December 2026). Olomoucký comes next (decided on 25 December 2026). The proposed order after it: Jihomoravský, then westwards. Whether Praha and Středočeský go together is still to be decided.

| Kraj            | Prepare it with                            | State                                             |
| --------------- | ------------------------------------------ | ------------------------------------------------- |
| Zlínský         | `lab init CZ ai-routes/data/gtfs/cz CZ-72` | Done, 27 routes, all approved                     |
| Moravskoslezský | `lab init CZ ai-routes/data/gtfs/cz CZ-80` | Done, 58 routes, all approved, 3 of them inactive |

A kraj's border comes from Nominatim, as `data/areas/<ISO code>.geojson`.

## Usage type

**Tourist trains in the national timetable on a public line are Regular**, with the tag for how often, even where no other trains run (Svobodné Heřmanice - Kylešovice [junction], Malá Morávka - Bruntál; decided on 25 December 2026). It is a special case of Czechia. Excursion trains over works and mining lines stay Special.

## The timetable

- `data/gtfs/cz` is Oběhy's GTFS (licence CC0) of the national timetable, version of 23 December 2026. It covers the whole timetable year, 13 December 2026 to 11 December 2027, every operator, the small excursion ones included (KŽC Doprava, Railway Capital).
- To renew it, download https://motis.obehy.cz/get-feeds/cz-czptt-gtfs.zip, then `node ai-routes/tools/czechFeed.mjs ai-routes/data/gtfs/cz <the zip>`. It joins the trains that the feed cuts where a line's name changes, and leaves out the buses, which the feed marks as such.
- **Checked on 25 December 2026** against the source, Správa železnic's XML at https://portal.cisjr.cz/pub/draha/celostatni/szdc/2027/ (the yearly file, and one file for each change since). Of the 12,944 trains in both, 12,940 have the same stops, and the other four have more stops in Germany. Of the 1,394 trains with fewer days or none, 1,386 have a published cancellation. In a sample of 25 of those, 24 had the same days, and one differed by a day. The numbers of trains over the borders agree with the Slovak, Polish and Austrian timetables.
- **Trains end at the border stations** in it: those to Slovakia at Střelná, or at Horní Lideč where they don't stop at Střelná. So the trains counted between Horní Lideč and Střelná are too few.
- **Suspicious links:** where a station's lines aren't joined near its point, `lab init` finds a way of 100 km round. `BRANCHES` in `czechFeed.mjs` gives the trains of one line a point on their own track. A station can have several. Add to it when a new kraj lists such links. Hlubočky-Mariánské Údolí - Olomouc is still one, for Olomoucký.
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

`lab todo` still lists five links, which all belong to those lines.

### No routes for

- **Nemotice - Koryčany**: closed to passengers in 1980. Only its end lies in this kraj, the rest in Jihomoravský.
- **The forest railway at Rajnochovice** (300 m) and a garden railway at Březnice (130 m).
- **Excursion trains** Rožnov pod Radhoštěm, Vizovice and Vsetín - Ostravice run on lines that have their routes.
- **For Olomoucký:** Kojetín - Tovačov had excursions in 2026, on 1 and 8 May and on Saturdays in summer (Kroměřížská dráha) and on 13 December (CityRail).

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

`lab todo` still lists nine links. All belong to those lines or lie abroad, but for Albrechtice u Českého Těšína - Chotěbuz, 498 m of a second track.

### No routes for

- **Coal and works lines** without excursion trains, each with a note: Bohumín - Orlová, Paskov, Staříč, Kravaře ve Slezsku - Kobeřice, the branches to the mines, the ironworks at Třinec, Vítkovice and Kunčice.
- **The curve Polanka nad Odrou - Ostrava-Vítkovice**, which lost its last long-distance trains in 2013.
- **The siding of the Radegast brewery at Nošovice**, with excursion trains in 2018 and 2019.
- **The mine railway at Landek Park** (170 m), and a garden railway at Vřesina, which is not in the map data.
- **Christmas trains** Ostrava střed - Havířov and Vratimov, Havířov - Albrechtice, Frýdek-Místek - Frýdlant nad Ostravicí and Dobrá run on lines that have their routes.

### To look at again

- **May 2027:** the summer running days of Slezský železniční spolek (the mining lines, Bruntál - Malá Morávka) and of the Hvozdnický expres. Closing the line to Malá Morávka was proposed in 2025.
- **December 2027:** do trains run again between Opava východ, Hlučín and Chuchelná? The flood of 14 September 2024 broke the line. Do the Christmas trains to Petrovice u Karviné and Sviadnov run again?
