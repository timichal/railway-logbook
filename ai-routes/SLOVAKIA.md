# Slovakia, in one session

Read with `README.md` and `BRIEF.md`. Looked into on 24 December 2026, before any route was made, apart from the three that came with Poland. EGTRE's three pages on Slovakia are in `data/egtre/pages/`, last edited on 21 December 2026.

The whole country at once, not by region. It has about 8,600 km of track on the map, over twice as much as Dolnośląskie, the largest voivodeship by routes. Leftover track comes last and is the bulk of it, so `lab export` once the timetabled routes are in, and let the admin commit there.

## Before starting

1. **Śląskie is finished and exported.** `lab init` replaces the timetable and the track list, which there is only one of.
2. **The country borders are loaded:** `npx tsx src/scripts/importCountryBoundaries.ts`. On 24 December 2026 the table `country_boundaries` was empty in the local database, and without it stations at a border can get the wrong country. The script corrects the routes already there too.
3. **The timetable** goes into `data/gtfs/sk/`, unzipped (address in `README.md`). Then `lab init SK ai-routes/data/gtfs/sk`. Not tried yet.

## The timetable

- ŽSR's feed, version of 18 December 2026, covers the whole timetable year, 13 December 2026 to 11 December 2027, so the summer is in it. 2,459 trips and 907 stops, all with coordinates. It has no track shapes.
- Operators: ZSSK, RegioJet, Leo Express, and Leo Express Slovensko (Bratislava - Komárno). The lines in the Tatras are in it.
- **Replacement buses are listed as trains:** it has 26 trips to Skalica na Slovensku, where EGTRE says buses have run since 6 July 2026. Check the other lines EGTRE names as up for buses in 2027 the same way.
- **Not in it, so to be looked up:** Spišské Podhradie, Trenčianske Teplice, Levoča, Lednické Rovne, Ružomberok - Zápalkáreň, Čierny Balog. Those are the ones tried by name. The other narrow-gauge, museum and children's railways are on EGTRE's General Information page.
- ŽSR has a PDF for each line, and a list of the lines for which no passenger trains were ordered ("Zoznam tratí, kde nebola objednaná osobná železničná doprava"), at https://www.zsr.sk/sluzby-verejnosti/pre-cestujucich/cestovny-poriadok-2026-2027. They tell more than the feed about lines with buses or without trains.

## Open ends

Three routes in `SK.json` came with Małopolskie, Podkarpackie and Śląskie. The last one waits for approval. The next line starts at the same point.

| End               | Point             | The line that ends there |
| ----------------- | ----------------- | ------------------------ |
| Medzilaborce      | 21.90542,49.26135 | from Łupków, hidden      |
| Plaveč            | 20.89331,49.34569 | from Muszyna             |
| Skalité-Serafínov | 18.96407,49.50155 | from Zwardoń, to approve |

The crossings to Czechia, Austria and Hungary are all still to be made, whole, as in `BRIEF.md` section 2. Add their far ends here for those countries.

## To settle on the way

- Buses in place of trains: EGTRE lists eight lines ZSSK sought buses for, possibly from February 2027. The ministry said on 18 December 2026 that Turzovka - Makov and Skalité - Zwardoń keep their trains. Look for news on the others, and give those routes a "Recheck".
- Zvolen - Šahy closed on 13 December 2025, a year before the date from which `BRIEF.md` section 7 enters a closed line as shown.
