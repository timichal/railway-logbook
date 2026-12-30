# Netherlands

Read with `README.md` and `BRIEF.md`. EGTRE's pages on the Netherlands are in `data/egtre/pages/`.

|     | Part                                                                                           | Area      | Routes | State                     |
| --- | ---------------------------------------------------------------------------------------------- | --------- | ------ | ------------------------- |
| 1   | East: Groningen, Friesland, Drenthe, Overijssel, Flevoland, Gelderland, Noord-Brabant, Limburg | `NL-east` | 92     | Approved 30 December 2026 |
| 2   | West: Utrecht, Noord- and Zuid-Holland, Zeeland                                                | `NL-west` | 71     | Approved 30 December 2026 |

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
- **Brabant:** **Vught [junction]**, 1.4 km north of Vught, for the line to Tilburg. From **Lage Zwaluwe** to **Breda-Prinsenbeek [junction]**, 0.8 km north of the station, the high-speed line and the conventional one run 20 to 50 m apart, and one route on the high-speed tracks is for both (the admin's choice, 30 December 2026). The conventional tracks and the link between the lines near Zevenbergschen Hoek have only notes. Lage Zwaluwe is also for Roosendaal.
- **Limburg:** Blerick, Maastricht, Maastricht Noord and **Heerlen [junction]**. The split at Maastricht is the admin's choice (30 December 2026), though nothing leaves there. Heerlen has none.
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

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 34 to 37), a calendar of special trains (treinposities.nl) and the web were gone through. Of the 73 routes 66 are regular, 4 heritage and 3 special, 1 of them inactive.

### Where lines are split

- **Rotterdam - Dordrecht:** **Barendrecht [junction]**, where the high-speed line leaves. It splits at Lage Zwaluwe, on its own tracks 55 m from the platforms: see "The east", Brabant.
- **Dordrecht:** **De Staart [junction]**, 1.6 km east of Stadspolders, for the steam trains to De Staart. The route from Geldermalsen, made with the east, was moved to it.
- **Den Haag:** the sides of the triangle between HS, Centraal and Laan van NOI are routes of their own.
- **Leiden - Haarlem and Schiphol:** **Warmond [junction]**, where the two tracks cross.
- **Woerden - Utrecht and Breukelen:** **Harmelen [junction]**.
- **Amsterdam:** **Riekerpolder [junction]** and **Duivendrecht [junction]** on the southern line, **Diemen [junction]** for Weesp, 3.5 km before it, where the tracks come close together. Diemen Zuid, for the halt Amsterdam ArenA. Sloterdijk has two levels: the lines on the upper one end 8 m from where the tracks cross.
- **Weesp:** **Muiderberg [north junction]** and **[south junction]** are the ends of the curve between Almere and Hilversum. The north one was called Muiderberg [junction] when the east was made.
- **Utrecht:** **Blauwkapel [junction]** for the museum shuttle, Den Dolder for Baarn, and **De Haar [junction]** for Rhenen.
- **Goes:** only two routes meet here. The split is for the museum railway, whose station is 0.5 km away.
- **No split**, as each line has its own tracks: the last 3.1 km into Gouda from Den Haag, Rotterdam and Alphen, and the 3.9 km before Hoofddorp from Leiden and by the high-speed line. Breda from Roosendaal and by the curve from the high-speed line (3.5 km) is the same. The admin looked at all three on 30 December 2026 and left them so: single cases, not a rule.

### Types decided

- **Heritage & tourist:** Goes SGB - Hoedekenskerke, Hoorn SHM - Medemblik, Scharendijke - De Punt (RTM) and Wassenaarse Wetering - Valkenburg ZH.
- **Regular:** the shuttle to the railway museum, Utrecht Maliebaan - Blauwkapel [junction], as it has ordinary NS trains in the national timetable (decided on 30 December 2026).
- **Special:** De Staart - De Staart [junction], for Dordt in Stoom, every second year, and Amsterdam ArenA - Diemen Zuid, for football supporters. No dates of recent trains were found for that halt: it is a route because the admin wants it (30 December 2026).
- **Incomplete track:** Alphen aan den Rijn - Woerden, as OSM lacks the bridge over the Gouwe. No trains run between Alphen and Bodegraven until 13 July 2027. The whole route is hidden till then, although trains run between Bodegraven and Woerden.

### No routes for

- **The Hemboog** at Amsterdam Sloterdijk, used by the trains between Zaandam and Schiphol. Their platforms on it belong to the station, where the two routes end. Left so for now by the admin on 30 December 2026, to be looked at again with other curves: see "Maybe later" in `README.md`.
- **Hoedekenskerke - Baarland:** the railcars of the museum railway from Goes used to run on to Baarland, but since 2024 all trains terminate at Hoedekenskerke.
- **Other curves:** Schiedam - Rotterdam Noord ("Bokito"), the eastern one of the two between Diemen Zuid and Bijlmer ArenA (the western one has the halt Amsterdam ArenA), and the one at Haarlem.
- **The way through the yard Binckhorst** has an inactive route since 30 December 2026, Den Haag HS - Voorburg (Special, "Diversions"), for the trains of 29 and 30 January 2026.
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
- **Summer 2027:** whether trains for football supporters still run to the halt Amsterdam ArenA.
- **Autumn 2027:** whether excursions ran again to one of the ports.
