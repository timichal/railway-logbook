# Netherlands

Read with `README.md` and `BRIEF.md`. EGTRE's pages on the Netherlands are in `data/egtre/pages/`.

|     | Part                                                                                           | Area      | Routes | State                                       |
| --- | ---------------------------------------------------------------------------------------------- | --------- | ------ | ------------------------------------------- |
| 1   | East: Groningen, Friesland, Drenthe, Overijssel, Flevoland, Gelderland, Noord-Brabant, Limburg | `NL-east` | 92     | Entered on 29 December 2026, to be approved |
| 2   | West: Utrecht, Noord- and Zuid-Holland, Zeeland                                                | `NL-west` | 70     | Entered on 29 December 2026, to be approved |

Nine more were made with the neighbours, from Germany and Belgium to the first station or junction in the Netherlands.

## The timetable

- `data/gtfs/nl` holds the trains of every operator, version of 29 December 2026, from 28 December 2026 to 11 December 2027: https://gtfs.ovapi.nl/nl/gtfs-nl.zip (OVapi, free). It asks for a User-Agent that says who calls, and for one download a day at most.
- Made with `node ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/nl <zip>`.
- Trains were counted on Wednesday 27, Saturday 30 and Sunday 31 January 2027, and compared with 14 April and 13 October.
- **Works are not in it beyond the first weeks.** The list of them, with dates for the whole year, is https://www.rijdendetreinen.nl/en/engineering-works/upcoming. Its headings give a line by its two ends: the page of each one names the stretch that is closed.
- `lab todo` lists links that are no gaps, as fast trains pass many stations. `linkGaps.mts` finds none in either part.

## Look out for

The longer closures of 2027, first and last day without trains:

| Line                                         | Without trains                                  |
| -------------------------------------------- | ----------------------------------------------- |
| Lelystad - Zwolle                            | 6 to 14 February, 9 to 20 April                 |
| Ede-Wageningen - Arnhem                      | 23 and 24 January, 20 to 28 February            |
| Tilburg, all lines                           | 28 April to 12 May                              |
| Apeldoorn - Deventer                         | 17 to 23 May                                    |
| Arnhem Velperpoort - Dieren                  | 29 May to 6 June                                |
| Helmond - Blerick                            | 29 May to 6 June                                |
| Lage Zwaluwe - Breda                         | 29 May to 6 June                                |
| Houten - Geldermalsen                        | 7 to 27 June                                    |
| Sittard - Heerlen                            | 3 to 7 July                                     |
| Eindhoven - Roermond                         | 9 to 20 July                                    |
| Amersfoort - Apeldoorn                       | 17 to 25 July                                   |
| Arnhem - Nijmegen                            | 25 July to 22 August                            |
| Breda - Tilburg                              | 13 to 21 August                                 |
| Geldermalsen - Tiel                          | 20 September to 5 October                       |
| Zevenbergschen Hoek - Breda, high-speed line | 16 to 22 October                                |
| Nijmegen - Roermond, somewhere on it         | nearly 160 days, most of them not published yet |

In the west: Rotterdam - Gouda from 2 to 22 July, Dordrecht - Lage Zwaluwe from 10 September to 1 October, Rotterdam - Zwijndrecht and the high-speed line from 16 to 22 October, Utrecht Overvecht - Hilversum from 31 March to 2 April, and Alphen aan den Rijn - Bodegraven until 13 July.

- **Electrification:** Nijmegen - Roermond by the end of 2027, Almelo - Hardenberg late in 2028, Hengelo - Zutphen by 2030.
- **Stations with two dots** in OSM have one for the museum railway: Apeldoorn, Dieren, Veendam and Schin op Geul.

## The east

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 34, 35, 37 and 46) and the web were gone through. Of the 92 routes 83 are regular, 8 heritage and 1 special. Lines were entered as far as their first split in the west, and joined there when the west was made.

### Where lines are split

- **Zwolle:** **Herfte [junction]** for the lines to Meppel and Emmen, **Hattemerbroek [junction]** (2.8 km) for Amersfoort and Lelystad.
- **Deventer and Zutphen:** **Deventer [junction]** for the line to Zutphen, **Zutphen [north junction]** for Hengelo and **[south junction]** for Winterswijk.
- **Winterswijk:** no train runs through. As one route it couldn't be approved: the direct way between its ends is shorter.
- **Enschede:** the tracks from Hengelo and from Gronau don't meet.
- **Apeldoorn - Arnhem:** Barneveld [junction], **De Haar [junction]** (west of Ede-Wageningen, for the line to Utrecht), Arnhem Velperpoort and Zevenaar.
- **The Betuwe:** Elst, **Elst [junction]** and **Meteren [junction]**, for the lines to Tiel and 's-Hertogenbosch and the Betuweroute.
- **Brabant:** **Vught [junction]**, 1.4 km north of Vught, for the line to Tilburg. **Zevenbergschen Hoek [north junction] and [south junction]** are where the high-speed line and the ordinary one meet, and Lage Zwaluwe is for Roosendaal.
- **Limburg:** Blerick, Maastricht Noord and **Heerlen [junction]**. Maastricht and Heerlen have no split: nothing leaves there.
- **For museum lines:** Dieren and Schin op Geul.
- **No split**, as each line has its own track into the station: Leeuwarden, Groningen Europapark, Arnhem from the west, Tilburg from the east, Eindhoven, Roermond, Roosendaal, Amersfoort and Breda.

### Types decided

- **Heritage & tourist:** Apeldoorn - Dieren (VSM), Haaksbergen - Boekelo (MBS), Veendam - Stadskanaal and Stadskanaal - Nieuw-Buinen (STAR), Schin op Geul - Simpelveld, Simpelveld - Kerkrade ZLSM and Simpelveld - Bocholtz (Miljoenenlijn), and the narrow-gauge line at Rijssen. Most of their days are those of 2026.
- **Special, for diversions:** Meteren [junction] - Elst [junction] on the Betuweroute, 22 to 24 January 2027, when Ede-Wageningen - Arnhem is closed. The way was worked out from the times.

### No routes for

- **The Betuweroute** otherwise: Kijfhoek - Meteren, Elst - Zevenaar and the curve to Nijmegen.
- **Hamont - Weert:** towns on both sides ask for trains, and nothing is decided.
- **Nieuw-Buinen - Musselkanaal:** track of the museum railway, without trains since October 2018.
- **Freight lines:** Lage Zwaluwe - Oosterhout, Moerdijk, Sittard - Born, Geleen - Stein, Maastricht - Lanaken, Oss, Delfzijl, Eemshaven and the curve at Haren.
- **Narrow-gauge railways inside museums:** Erica, Barger-Compascuum (closed until the middle of 2027), Heteren, Losser, Vriezenveen and Zevenaar, after the case of Serrig in `GERMANY.md`.
- **Rail bikes:** Kleve - Groesbeek and Hengelo - Boekelo.
- **Amusement parks:** the steam train of the Efteling, Slagharen and Hellendoorn.
- **Excursions:** those found for 2026 and 2027 run on lines that have routes, or on the goods lines named under "The west".
- **Yards and works sidings** have notes by place, and were not searched for by name.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Spring 2027:** the running days of the museum lines.
- **Middle of 2027:** whether the Veenpark at Barger-Compascuum opens again.
- **2028:** the decision on the Nedersaksenlijn, regular trains from Veendam by Stadskanaal to Emmen.

### Open ends

None left: the west was joined to all of them on 29 December 2026.

## The west

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 34 to 37), a calendar of special trains (treinposities.nl) and the web were gone through. Of the 70 routes 63 are regular, 6 heritage and 1 special.

### Where lines are split

- **Rotterdam - Dordrecht:** **Barendrecht [junction]**, where the high-speed line leaves. It passes Lage Zwaluwe on its own tracks, 40 m from the station, and has no split there.
- **Dordrecht:** **De Staart [junction]**, 1.6 km east of Stadspolders, for the steam trains to De Staart. The route from Geldermalsen, made with the east, was moved to it.
- **Den Haag:** the sides of the triangle between HS, Centraal and Laan van NOI are routes of their own.
- **Leiden - Haarlem and Schiphol:** **Warmond [junction]**, where the two tracks cross.
- **Woerden - Utrecht and Breukelen:** **Harmelen [junction]**.
- **Amsterdam:** **Riekerpolder [junction]** and **Duivendrecht [junction]** on the southern line, **Diemen [junction]** for Weesp. Sloterdijk has two levels: the lines on the upper one end 8 m from where the tracks cross.
- **Weesp:** **Muiderberg [north junction]** and **[south junction]** are the ends of the curve between Almere and Hilversum. The north one was called Muiderberg [junction] when the east was made.
- **Utrecht:** **Blauwkapel [junction]** for the museum shuttle, Den Dolder for Baarn, and **De Haar [junction]** for Rhenen.
- **Goes:** only two routes meet here. The split is for the museum railway, whose station is 0.5 km away.
- **No split**, as each line has its own tracks: the last 3.1 km into Gouda from Den Haag, Rotterdam and Alphen, and the 3.9 km before Hoofddorp from Leiden and by the high-speed line.

### Types decided

- **Heritage & tourist:** Goes SGB - Hoedekenskerke - Baarland, Hoorn SHM - Medemblik, Scharendijke - De Punt (RTM), Wassenaarse Wetering - Valkenburg ZH, and the shuttle to the railway museum, Utrecht Maliebaan - Blauwkapel [junction]. The shuttle has ordinary NS trains, but leads to the museum alone.
- **Special:** De Staart - De Staart [junction], for Dordt in Stoom, every second year.
- **Incomplete track:** Alphen aan den Rijn - Woerden, as OSM lacks the bridge over the Gouwe. No trains run between Alphen and Bodegraven until 13 July 2027. The whole route is hidden till then, although trains run between Bodegraven and Woerden.

### No routes for

- **The Hemboog** at Amsterdam Sloterdijk, used by the trains between Zaandam and Schiphol. Their platforms on it belong to the station, where the two routes end.
- **Other curves:** Schiedam - Rotterdam Noord ("Bokito"), the way through the yard Binckhorst at Den Haag, Diemen Zuid - Bijlmer ArenA with the halt Amsterdam ArenA for football supporters, and the one at Haarlem.
- **Goods lines:** to the port of Rotterdam with Kijfhoek and the Betuweroute, to Vlissingen-Oost, on the canal at Terneuzen, in the port of Amsterdam, and Amersfoort - Leusden.
- **Excursions over them:** European Railtours ran to Westhaven, Moerdijk and Oosterhout on 1 November 2025, and to Vlissingen-Oost on 29 August 2026. A trip to Pernis and Waalhaven was planned for 28 August 2026. Each place had them in one year only, so they are named in the notes. A second visit makes a route.
- **The steelworks at IJmuiden:** its museum steam trains have not run since 2022.
- **Metros and trams on former railway lines:** Schiedam - Hoek van Holland, Den Haag - Rotterdam by Pijnacker, and Zoetermeer.
- **The museum tramway Amsterdam - Amstelveen**, a former railway line with historic trams on Sundays, after the case of Mariazell - Erlaufsee.
- **The Amsteltrein** in the Amstelpark, a round of 1.9 km, and the trains in the playground Linnaeushof and the zoo of Amersfoort, as park railways.
- **Yards and works sidings** have notes by place, and were not searched for by name.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Spring 2027:** the running days of the museum lines, and whether the narrow-gauge trains at Valkenburg run further round the lake.
- **July 2027:** Alphen aan den Rijn - Woerden, once the bridge is open and back in OSM.
- **Autumn 2027:** whether excursions ran again to one of the ports.
