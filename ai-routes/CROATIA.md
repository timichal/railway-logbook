# Croatia

Read with `README.md` and `BRIEF.md`. EGTRE's three pages on Croatia are in `data/egtre/pages/`, last edited on 12 December 2026.

Made in one session, as a whole, on 24 December 2026: 69 routes, one of them stored in `HU.json` (Magyarbóly - Beli Manastir). All were approved that day. Sutla - Savski Marof was made with Slovenia. Leftover track is in `HR.track-notes.json`.

## The timetable

- `data/gtfs/hr` is HŽPP's own feed, https://www.hzpp.hr/GTFS_files.zip, fetched on 24 December 2026. It covers the whole timetable year, 13 December 2026 to 11 December 2027, so the summer is in it. Licence: Otvorena dozvola, which asks for the credit "HŽ Putnički prijevoz d.o.o. (GTFS vozni red), Otvorena dozvola" with a link and the date.
- **Not in it:** the international trains and their border stretches (Novo Drnje, Dobova, Tovarnik - Šid), and MÁV's trains Pécs - Beli Manastir. HŽPP's international timetable (PDF) has the first, MÁV's timetable of line 65 (PDF) the last.
- **Replacement buses for works are listed as trains.** What runs as a bus is on https://www.hzpp.hr/hr/informacije. The routes of type 3 in the feed are other buses (Rijeka - Lupoglav, Karlovac - Bubnjarci).
- Trains to Pula by Slovenia jump from Zaprešić to Buzet in the feed, and `lab path` and `lab todo` draw them by Rijeka. The links `todo` lists at Sesvete and Podsused are detours drawn by the tool as well: every track there has its route.
- There is no heritage, museum or narrow-gauge railway with trains in Croatia. EGTRE, the atlas, web searches and OSM agree. OSM's tourist track is only exhibits and miniature railways, all under 600 m: the museum in Zagreb, Jasenovac, the salt works at Ston, a garden railway near Pisarovina. Overpass refuses requests from here (406), so this comes from Geofabrik's Croatia extract of 23 December 2026, filtered with `osmium tags-filter`.

## Where lines are split

- **Zagreb [junction]** is the switch where the curve from Zagreb Zapadni kolodvor joins. The lines from Karlovac and Sisak have a track each from there to Zagreb Klara, side by side for 2.6 km, so they are not split where they part.
- **Oštarije** is a triangle with all three sides in use: from Ogulin to Karlovac, from Ogulin to Plaški, and the fast trains Zagreb - Split.
- **Knin:** Oštarije [south junction] - Knin and Perković - Knin stay split for the line to Zadar, whose trains should return in 2028 (decided on 24 December 2026).
- **Rijeka:** Rijeka - Oštarije [west junction] and Šapjane - Rijeka stay split, though only the two meet there, as no train runs through (decided on 24 December 2026).
- **Čakovec:** the lines to Kotoriba and Mursko Središće have a track each as far as Čakovec-Buzovec, so both end at Čakovec.

## Open ends

Where the routes end on the other side of the border. The next line of that country starts at the same point.

| End        | Point             | The line that ends there |
| ---------- | ----------------- | ------------------------ |
| Gyékényes  | 16.95601,46.24920 | from Novo Drnje          |
| Magyarbóly | 18.49073,45.83480 | from Beli Manastir       |
| Čapljina   | 17.69771,43.10986 | from Metković            |

The Hungarian line Gyékényes - Barcs runs beside the border and stays in `lab todo` until Hungary is made.

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note, and for the network:

- **March 2027:** do trains from Bosnia run to Volinja? Then Dobrljin - Volinja gets a route, from 16.47779,45.15244 to the end of Volinja - Sunja (16.48610,45.20233). It has only a note until then (decided on 24 December 2026).
- **During 2028:** trains return Knin - Zadar. The routes are already split at Knin for it.
- **December 2027:** regular trains Tovarnik - Šid. Only the Optima Express uses that line, so it has just a note (decided on 24 December 2026). A route would run from the end of Vinkovci - Tovarnik (19.14854,45.15543) to 19.22169,45.11753.
- **June and December 2027:** the page of HŽPP above, for the buses without an end date (Macinec - Čakovec, Križevci - Sveti Ivan Žabno, Pleternica - Čaglin).
- **July 2027:** Rosalnice - Bubnjarci, the border stretch that has only a note (in `SLOVENIA.md` as well).
