# Slovenia

Read with `README.md` and `BRIEF.md`. EGTRE's three pages on Slovenia are in `data/egtre/pages/`, last edited on 13 December 2026.

Made in one session, as a whole, on 24 December 2026: 53 routes, 2 of them in `IT.json` and one in `HR.json`. All were approved that day. Its leftover track is in `SI.track-notes.json`.

## The timetable

- `data/gtfs/si` holds the trains of the national feed (IJPP), version of 23 December 2026, made with `mergeFeeds.mjs`. It covers the whole timetable year, 13 December 2026 to 11 December 2027, so the summer is in it.
- The original (https://nap.si, dataset "IJPP") needs a login. A mirror without one: https://gitlab.com/api/v4/projects/derp-si%2Fgtfs-generators/packages/generic/IJPP/latest/ijpp_intl_gtfs.zip. Licence CC BY-SA 4.0.
- **Many international trains are listed twice**, once by SŽ and once by the operator across the border (ÖBB, HŽ, MÁV, Trenitalia, DB). Count each train number once a day, as `hourly.mjs` doesn't.
- **Replacement buses** are routes of SŽ named "BUS", left out of `data/gtfs/si`: Ljubljana - Logatec, Divača - Koper and Ljubljana - Celje. They are listed for the whole year, though those to Logatec should end in March 2027.
- **Not in it:** the museum trains, the car trains Bohinjska Bistrica - Most na Soči and the cave railway at Postojna. The daily summer trains to Pula are in it only as far as Rakitovec.
- `lab todo` lists links with SŽ's stations of over 200 km (Notranje Gorice - Preserje, Lesce-Bled - Jesenice). They are no missing track there but dead ends: the first is the OSM error below, the second the station of Jesenice, mapped as under construction.
- SŽ's passenger site, potniski.sz.si, bars automated reading: don't fetch it. Search results show some of it.
- **Museum trains** of SŽ ran in 2026 on lines that have regular trains (Ljubljana - Litija, the Bohinj line, Ormož - Murska Sobota), so they got no routes. The forum vlaki.info has a thread with the dates for each year.

## Without track in OSM

- **Notranje Gorice - Preserje** (Pivka - Ljubljana, an OSM error): each of the two tracks is in use on one side only, and the crossover between them is still under construction in OSM.
- The mine train at Mežica (Podzemlje Pece, 3.5 km into the mine), a visitor ride. It would be a note at most, and there is no track to put one on.

## Open ends

Where the routes end on the other side of the border. The next line of that country starts at the same point.

| End              | Point             | The line that ends there            |
| ---------------- | ----------------- | ----------------------------------- |
| Savski Marof     | 15.74007,45.87201 | from Sutla                          |
| Hromec           | 15.80853,46.20663 | from Sveti Rok ob Sotli             |
| Macinec          | 16.32560,46.38754 | from Središče                       |
| Mursko Središće  | 16.44643,46.50831 | from Lendava                        |
| Šapjane          | 14.24440,45.47664 | from Ilirska Bistrica               |
| Buzet            | 13.98518,45.42625 | from Rakitovec                      |
| Bajánsenye       | 16.35806,46.81813 | from Hodoš                          |
| Villa Opicina    | 13.79119,45.69446 | from Sežana                         |
| Gorizia Centrale | 13.60682,45.93302 | from Šempeter pri Gorici [junction] |

Sutla - Harmica is still to be made, with Croatia: the line leaves at Sutla, where Dobova - Savski Marof is split for it.

Rosalnice - Kamanje has only a note: no passenger trains since 5 April 2021.

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note:

- **July 2027:** do trains run again Rosalnice - Kamanje, once the works on the Croatian side end on 30 June?
- **August 2027:** does an excursion train run to Gornja Radgona for the AGRA fair? The last one found ran on 24 August 2024.
- **October 2027:** the new line Divača - Koper, whose trials are planned from 1 October 2027. When passenger trains move to it, the old line needs a look too.
