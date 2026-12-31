# Deciding what runs on a line

A published timetable or data feed is where to start, not the answer. An absent line is **not found yet**, never "no trains".

1. **Feed or PDF.** Note its first and last date and which operators it covers. Keep trains and buses apart: replacement buses are often listed like trains (`feedDates.mjs`).
2. **Timetable search engine**, for every line that is missing from the feed, has buses, few trains, trains on part of the dates, or an operator without a feed. Look up at least:
   - a Tuesday to Thursday, a Friday, a Saturday, a Sunday
   - a school day and a school holiday
   - one summer week, or the last one published if next summer isn't out
   - after a timetable change or the announced end of works
     Direct trains only, both directions, and read whether it is a train or a bus.
3. **Excursion calendars.** Search engines and feeds usually leave these out: the operator of historical trains, the region's tourist board, the line's association.
4. **EGTRE**, for what to look for and what ended. The operator's search wins where they differ.

Record for each lookup: the engine, stations, dates looked up, the day it was done, and what came back. "No direct trains on 13, 15, 16 and 17 January 2027, looked up 22 December 2026" is evidence. "Not in the timetable" is not. If none of this settles it, confidence is low and the AI note says so under Unsure.

Use a search only where the site allows automated lookups (robots.txt and its terms), one at a time with pauses. Where it doesn't, list the lookups for a person or a connected browser. Never work around a refusal.

## Engines checked on 22 December 2026

| Engine                       | Result                                                       |
| ---------------------------- | ------------------------------------------------------------ |
| lefrecce.it (Trenitalia)     | Works, `searchItaly.mjs`. Undocumented, terms not read yet   |
| Swiss transport.opendata.ch  | Works for Switzerland, no Italian domestic stations          |
| cp.pt, viaggiatreno.it       | robots.txt doesn't bar searches. CP's search needs a browser |
| idos.cz                      | Terms forbid collecting data for further use. Not used       |
| bahn.de, ÖBB, rozklad-pkp.pl | robots.txt bars the search pages                             |
| RFI station boards           | Refuse automated requests                                    |
| Transitous                   | Bars automated lookups                                       |

Italy's feed is put together from five (see `ITALY.md`). Trenitalia's part runs from 19 December 2026 to 12 June 2027, without excursions or the summer. Trenord's runs to 11 December 2027. Trenitalia Tper's trains come from Trenitalia's timetable book, to 12 June 2027. Italo is missing. For excursions there, see Fondazione FS's calendar.
