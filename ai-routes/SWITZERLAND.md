# Switzerland

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Switzerland are in `data/egtre/pages/`.

|     | Part                                                                                                                      | Area           | Routes | State                                       |
| --- | ------------------------------------------------------------------------------------------------------------------------- | -------------- | ------ | ------------------------------------------- |
| 1   | North: Basel (both), Aargau, Zürich                                                                                       | `CH-north`     | 118    | Entered on 30 December 2026, to be approved |
| 2   | East: Schaffhausen, Thurgau, St. Gallen, both Appenzells, Glarus, Graubünden, Luzern, Zug, Schwyz, Uri, Ob- and Nidwalden | `CH-east`      |        | Next                                        |
| 3   | Middle: Bern, Solothurn, Jura, Neuchâtel, Fribourg                                                                        | `CH-middle`    |        |                                             |
| 4   | South-west: Vaud, Genève, Valais, Ticino                                                                                  | `CH-southwest` |        |                                             |

Eight more were made with the neighbours, from Austria and Germany to the first station in Switzerland.

## The timetable

- `data/gtfs/ch` holds the trains of every operator, version of 19 December 2026, for the timetable year from 13 December 2026 to 11 December 2027: https://data.opentransportdata.swiss/en/dataset/timetable-2027-gtfs2020/permalink (free, no login).
- Made with `node --max-old-space-size=12000 ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/ch --rail=91-19-B-j27-1,93-25-j27-1 <zip>`. The two routes named are the lines to Waldenburg and to the Dolder in Zürich, which the feed doesn't list as trains.
- `stop_times.txt` is 98 MB. GitHub refuses a file over 100 MiB and warns from 50 on.
- **The European Sleeper is not in it** (Brussel - Milano). Its days are on https://www.europeansleeper.eu/milan.
- **Works are in it only in part.** See the closures below.
- `lab todo` lists links that are no gaps, as fast trains pass many stations. `linkGaps.mts` tells the real ones.

## Look out for

- **Tramways that are railways by law** are `railway=tram` in OSM, and so not on the map: Liestal - Waldenburg (BLT line 19). See "Your call" in `README.md`.
- **Two ways between the same places** are common round Zürich. The approval finds a path again from the ends alone, so the longer of two ways needs an end on track of its own.

Closures of 2027 and 2028 in the north, from the works list of all Swiss railways, https://www.oev-info.ch/sites/default/files/2026-10/baustellen_isb_2027.xlsx (October 2026). The timetable data doesn't show the first two, and no announcement by the railways themselves was found:

| Line                                  | Without trains                             |
| ------------------------------------- | ------------------------------------------ |
| Adliswil - Langnau-Gattikon           | 1 April to 30 September 2027               |
| Forch - Esslingen                     | 18 July to 8 November 2027                 |
| Hinwil - Bäretswil                    | 1 November to 15 December 2027             |
| Adliswil - Sihlwald                   | 1 June to 30 November 2028                 |
| Berikon-Widen - Dietikon              | 1 May to 10 July 2028                      |
| Sissach - Olten, by Läufelfingen      | weekends in January 2027                   |
| Wohlen - Muri, Hendschiken - Lenzburg | weekends from 20 February to 14 March 2027 |
| Männedorf - Stäfa                     | weekends from 27 March to 18 April 2027    |
| Birmensdorf - Bonstetten-Wettswil     | weekends from 24 April to 7 May 2027       |

Stops closed: Waldburg until 15 May 2027, Neue Forch from 26 February 2027, and Wildpark-Höfli from 2027 to June 2028.

## The north

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 67, 68 and 69) and the web were gone through. Of the 118 routes 114 are regular, 3 heritage, and one is the night train's way through Basel, counted as regular.

### Where lines are split

- **Basel:** no split between Basel SBB and Muttenz. The European Sleeper has a route of its own, Basel Badischer Bahnhof - Muttenz, as it passes Basel without a stop, by the goods line.
- **Olten:** **Olten [north junction]** for the lines by the Hauenstein base tunnel and by Läufelfingen, **[east junction]** for Aarau.
- **Aarburg:** the triangle has **Aarburg [west junction]** and **[south junction]**, and Aarburg-Oftringen in the north.
- **Rothrist:** no split for the high-speed line from **Wanzwil [junction]**. It runs beside the old line for only 2.4 km, on its own tracks.
- **Däniken - Aarau** has two routes, by Schönenwerd and by the Eppenberg tunnel. Their tags tell them apart.
- **Lenzburg:** **Hendschiken [junction]** for the lines to Hendschiken and Othmarsingen.
- **Zürich Hauptbahnhof - Zürich Oerlikon** has two routes, by Wipkingen and by the Weinberg tunnel, and a third goes by Zürich Hardbrücke. The notes tell them apart.
- **Zürich - Thalwil:** the Zimmerberg tunnel is 0.3 km longer than the way by the lake, and the approval would take the shorter. So it is split at **Zürich Wiedikon [junction]**, just inside the tunnel's own track.
- **Opfikon - Bassersdorf [junction]** has two routes, by Kloten and by the airport.
- **Eglisau - Neuhausen** is one route across Germany, with Jestetten and Lottstetten.
- **The Sihltal line:** Zürich Giesshübel, where the Uetliberg line and the museum trains leave.

### Types decided

- **Heritage & tourist:** Zürich Wiedikon - Zürich Giesshübel and Sihlwald - Sihlbrugg (Zürcher Museumsbahn), Hinwil - Bauma (DVZO).
- **Regular:** Uetliberg - Zürich Giesshübel and Römerhof - Dolder, as commuters' lines with trains all day, all year. Rehalp - Esslingen (Forchbahn) is a Tram-train.

### No routes for

- **Goods lines and curves:** Mellingen - Wettingen by Baden Oberstadt, Laufenburg - Koblenz, Killwangen-Spreitenbach - Würenlos, the curves at Birr and Brugg, and the lines to the ports of Basel.
- **Curves with diverted or special trains only:** at Zürich Seebach, and at Zürich Altstetten towards Oerlikon and towards Wiedikon. Their notes give the dates found.
- **The marshalling yard at Dietikon:** trains to a railway show are planned for 29 and 30 May 2027, a single event.
- **Park, mine and field railways:** Schinznach, Rümlang, Herznach, Käpfnach and Otelfingen.
- **Yards and works sidings** have notes by place, and were not searched for by name.

### Left for the next parts

- **With the east:** Schaffhausen - Feuerthalen - Langwiesen - Etzwilen, though part of it is in the canton of Zürich, and Etzwilen - Ramsen.

### Open ends

| End                     | Point            | The line that ends there                   | For    |
| ----------------------- | ---------------- | ------------------------------------------ | ------ |
| Biberbrugg              | 8.72261,47.15659 | from Samstagern                            | East   |
| Emmenbrücke Gersag      | 8.27683,47.07827 | from Lenzburg                              | East   |
| Etzwilen                | 8.81853,47.66131 | from Oberwinterthur                        | East   |
| Frauenfeld              | 8.89639,47.55825 | from Oberwinterthur                        | East   |
| Neuhausen               | 8.62510,47.68299 | from Eglisau                               | East   |
| Neuhausen               | 8.62522,47.68302 | from Winterthur                            | East   |
| Pfäffikon SZ            | 8.77810,47.20318 | from Wädenswil                             | East   |
| Pfäffikon SZ            | 8.77809,47.20309 | from Samstagern                            | East   |
| Rapperswil SG           | 8.81688,47.22478 | from Zürich Stadelhofen                    | East   |
| Rapperswil SG           | 8.81691,47.22468 | from Rüti ZH                               | East   |
| Rotkreuz                | 8.43039,47.14203 | from Wohlen                                | East   |
| Sursee                  | 8.09781,47.17076 | from Zofingen                              | East   |
| Wil SG                  | 9.04092,47.46230 | from Winterthur Grüze                      | East   |
| Zug                     | 8.51511,47.17379 | from Sihlbrugg                             | East   |
| Zug Chollermüli         | 8.48614,47.18036 | from Zürich Altstetten                     | East   |
| Delémont                | 7.35020,47.36195 | from Basel SBB                             | Middle |
| Langenthal              | 7.78459,47.21751 | from Rothrist                              | Middle |
| Olten                   | 7.90781,47.35191 | from Rothrist, for Oensingen and Solothurn | Middle |
| Wanzwil [junction]      | 7.69411,47.19743 | from Rothrist                              | Middle |
| Saint-Louis (Haut-Rhin) | 7.55534,47.59012 | from Basel St. Johann                      | France |

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Spring 2027:** whether the railways announce the closures of the Sihltal line and the Forchbahn, and whether the museum trains to Sihlbrugg run in the meantime.
- **Basel Badischer Bahnhof - Muttenz:** the European Sleeper's way rests on EGTRE alone.
