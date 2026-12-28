# Sweden

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Sweden are in `data/egtre/pages/`: "Sweden", its list of obscure and sparse services by region, and "Sweden - General Information".

The plan was proposed by the AI on 28 December 2026. Part 1 is done, parts 2 and 3 are not entered yet.

**Size:** 249 old routes, as the admin gave them. **3 parts, in this order**, each touching a finished one. The regular lines are an estimate from the timetable's station network, without [junctions], museum lines and lines for excursions, so expect some 80 to 105 routes in each.

|     | Part                                                                                              | Regular lines | Area        |
| --- | ------------------------------------------------------------------------------------------------- | ------------- | ----------- |
| 1   | South: Skåne, Blekinge, Halland, Kronoberg, Kalmar, Jönköping, Gotland                            | 40            | `SE-south`  |
| 2   | Middle: Västra Götaland, Värmland, Örebro, Östergötland, Södermanland, Västmanland                | 48            | `SE-middle` |
| 3   | North: Stockholm, Uppsala, Dalarna, Gävleborg, Västernorrland, Jämtland, Västerbotten, Norrbotten | 54            | `SE-north`  |

- Prepare a part with `lab init SE ai-routes/data/gtfs/se <area>`. The local database is still set to part 1.
- Each area is its län joined, from Nominatim.
- If part 3 gets too long, cut it at Gävle: Stockholm with Uppsala first, then the rest.

## The timetable

- `data/gtfs/se` holds the trains of the national feed (Trafiklab's GTFS Sverige 2, CC0), version of 27 December 2026, made with `node ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/se <zip>`.
- The original needs an API key. The Mobility Database keeps a public copy, renewed often: https://files.mobilitydatabase.org/mdb-2661/latest.zip.
- **The summer is there only for some operators.** The feed's own dates run to December 2027, but each operator ends where its data does:

| Until             | Operators                                                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 11 December 2027  | Västtrafik, Skånetrafiken, SL (Stockholm), Öresundståg, Krösatågen, SJ Nord (from 15 March)                                |
| Autumn 2027       | Snälltåget (3 October), TJF (22 June to 11 September)                                                                      |
| 11 to 13 June     | SJ, Mälartåg, Tåg i Bergslagen, Östgötatrafiken, Jönköpings Länstrafik, X-trafik, Arlanda Express, Tågåkeriet i Bergslagen |
| 31 May            | Norrtåg                                                                                                                    |
| 31 March          | Värmlandstrafik                                                                                                            |
| February to March | VR and Vy, with the trains to Norway                                                                                       |

- **Inlandsbanan and Lennakatten** are in it without a single day of running. Both run in summer: take the days from their own sites.
- Tågåkeriet i Bergslagen (TÅGAB) has only a few trains in it. EGTRE has none of them between Kil or Kristinehamn and Ställdalen until 20 February.
- Trains are the types 101, 102 and 106. Left out are the buses (700 and 702), shared taxis (1501), the metro (401) and trams (900), among them Stockholm's Tvärbanan, Nockebybanan and Lidingöbanan.
- Station names abroad are in Swedish ("Köpenhamn H").
- Count on days when the operator has trains: January, April, and July where it has them.

- **When passenger trains ended** on a line: https://www.jarnvag.net/banguide/banor-gotaland, and its pages for Svealand and Norrland, have a page for each line, more exact than Wikipedia.
- **Works and diversions in Skåne:** https://www.skanetrafiken.se/banarbeten1/ lists them some three months ahead, with a page for each, which says when trains run on another line. The pages show their text only in a browser.

## Look out for

- **Night trains and winter sports trains** take ways of their own on some days, such as the lines that avoid Ånge, Vännäs and Göteborg C. EGTRE's "Sweden" page lists them by number (SE27/1 and on), with the days in 2027.
- **Closures** (EGTRE's general page): Göteborg - Stenungsund until 14 March 2027, Uddevalla - Strömstad, whose last section was to reopen on 13 December 2026, Uppsala - Sala from 10 to 30 July 2027, and Bjärka-Säby - Västervik from December 2027 for a year.
- **Saltsjöbanan** is closed at its Stockholm end: Saltsjö Järla - Henriksdal until 2027, Henriksdal - Slussen probably until 2028. It and Roslagsbanan are suburban railways apart from the national one, so they are routes like any other (`BRIEF.md`, section 1).
- **Bengtsfors - Mellerud** (Dal-Västra Värmlands Järnväg): tourist trains that may end from 2027.
- **Museum lines:** the yearly guide "Tågsommar" has most, with their days. tagsommar.se refuses automated reading, but a museum has the whole of 2026 as a PDF: https://www.ojs.nu/Dokument/ts26liten.pdf. OSM has the most narrow-gauge and museum track in Kalmar län, Västra Götaland, Uppsala län, Jönköpings län and Skåne.
- **The atlas** (maps 1, 2, 5, 6 and 8, and 41 for Skåne) is of October 2023.

## Part 1: the south

79 routes, entered on 28 and 29 December 2026: 68 regular, 4 special and 7 heritage. All were approved on 29 December 2026. EGTRE, the timetable, the atlas (maps 8 and 41), museum and narrow-gauge track in OSM, "Tågsommar" 2026 and the web were gone through. Lines were entered as far as Liseberg, Borås C, Falköping, Mjölby and Bjärka-Säby [junction]. **Københavns Lufthavn Kastrup - Malmö Hyllie** was approved with Denmark. It now ends at Lernacken [junction], is in `DK.json`, and was approved again on 29 December 2026.

### Where lines are split

- **Lernacken [junction]**, 3.6 km from Malmö Hyllie, is where the line to Malmö Syd Svågertorp leaves the one from København. A few long-distance trains use it.
- **Malmö Syd Svågertorp and Lockarp:** the lines from Hyllie, Lernacken, Fosieby and Lockarp meet at Svågertorp. **Lockarp** has four junctions, **west, north, east and south**, for the lines to Svågertorp, Fosieby, Tomelilla and Trelleborg, with a route on each side that has trains.
- **Fosieby [junction]** is where the line from Östervärn parts for Svågertorp and Lockarp.
- **Malmö godsbangård [junction]** is where the curve to Östervärn leaves, which only the EuroNight uses. **Arlöv [junction]**, 1 km from Burlöv, is where the line by Lomma leaves.
- **Kävlinge, Teckomatorp, Eslöv, Ramlösa and Åstorp** are the stations where the lines of Skåne part.
- **Kattarp [junction]** is there for the night trains to Åstorp, and **Ängelholm** a split for the diverted ones on the other line to Åstorp.
- **Eldsberga [junction]** is where the line to Markaryd leaves, and **Furet [junction]**, 2.2 km from Halmstad C, the one to Värnamo.
- **Kristianstad C:** the trains reverse there, so it splits the line. **Berga** splits the line Linköping - Kalmar for the same reason.
- **Gullberna [junction]**, 4 km from Karlskrona C, is where the lines from Kristianstad and Emmaboda come together, with one route from there to Karlskrona C. **Kalmar Södra [junction]** is the same for Kalmar C.
- **Jönköping C** splits the line, as those from Vaggeryd and Nässjö C both come in there. They part 2 km east, at **Rocksjön [junction]**, with one route for both from Jönköping C to there. **Halmstad C** is the same, with the lines from Varberg and Värnamo and Furet [junction] (the admin's decisions, 29 December 2026).
- **Jenny**, 4.5 km from Västervik, is where the narrow-gauge railway from Hultsfred joins. From there both run on one route.
- **For a museum line alone:** Bor, between Värnamo and Alvesta, as the railway to Ohs bruk starts beside it at Bor Norra.
- **Left whole**, as no line leaves there: Helsingborg C and Växjö. The admin approved the routes so.

### Types decided

- **Regular, with long works ahead:** Bjärka-Säby [junction] - Västervik, to be closed from 12 December 2027 to 10 December 2028, and Nässjö C - Eksjö, whose last trains in the timetable run on 11 April 2027. The dates are in the notes and under "Recheck:".
- **Regular, with works in 2027:** Lockarp [west junction] - Trelleborg C has no trains from 4 October to 29 November, and the timetable none until 11 December.
- **Regular, night trains only:** Östervärn - Malmö godsbangård [junction] and Kattarp [junction] - Åstorp.
- **Special, for diversions:** Eldsberga [junction] - Markaryd and Ängelholm - Åstorp. The second had diverted passenger trains in autumn 2026 as well, and has them on the evening of 16 January 2027 (the admin agreed to Special on 29 December 2026).
- **Special, for excursions:** Kristianstad C - Åhus, and Eksjö - Hultsfred, with trains in 2024 and 2027.
- **Heritage & tourist:** Hultsfred - Jenny, Brösarp - Sankt Olof, Bor Norra - Ohs bruk, Roma - Hesselby, Strömsnäsbruk - Traryd, Fagerrör - Trollskogen and Bläse Hamnen - Bläse Kalkbrottet.

### No routes for

- **Älmhult - Olofström:** goods line. Railbuses ran on one day, 3 May 2025.
- **Berga - Oskarshamn:** no regular trains since June 2019. Swedish Wikipedia has 2014, which the more detailed järnväg.net contradicts. The last excursion found was on 25 May 2024.
- **Hultsfred - Virserum - Åseda:** rail bikes. Heritage railbuses ran between Virserum and Åseda until 2025. They are being repaired, and no return is announced.
- **Goods lines:** Vetlanda - Pauliström (idle since 2023), Blomstermåla - Mönsterås bruk, Torup - Hyltebruk (idle since 2020), the lines to Torsvik, Verkö, Nymölla and Väröbacka, and the old lines into Falkenberg and Landskrona.
- **Rail bikes:** Markaryd - Strömsnäsbruk, Sankt Olof - Gyllebosjö, Broby, Tomelilla - Fyledalen, and Klippan - Ljungbyhed, which isn't in our data.
- **Curves:** Kattarp north, towards Ängelholm, and the one past Kristianstad C.
- **Rides inside parks and museums:** High Chaparral, Zafari Expressen on Öland and the railway museum at Kristianstad. At Mullsjö OSM has a narrow-gauge railway of which nothing was found.
- **Yards, ports and works sidings** have notes by place, and were not searched for by name.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Spring 2027:** whether railbuses run again between Virserum and Åseda, and the running days of the museum railways.
- **2028:** the regular trains Halmstad - Markaryd, with stations at Knäred and Veinge. The line stops being Special then.
- **2028 to 2031:** the electrification of Nässjö - Vaggeryd - Värnamo.

## Open ends

The part's own. Malmö Hyllie, left by Denmark, is joined.

| End                    | Point             | The line that ends there      | For part |
| ---------------------- | ----------------- | ----------------------------- | -------- |
| Liseberg               | 11.99610,57.69838 | from Varberg                  | Middle   |
| Borås C                | 12.93174,57.72090 | from Varberg                  | Middle   |
| Borås C                | 12.93179,57.72087 | from Värnamo                  | Middle   |
| Falköping              | 13.55249,58.17587 | from Jönköping C              | Middle   |
| Mjölby                 | 15.13206,58.32275 | from Nässjö C                 | Middle   |
| Bjärka-Säby [junction] | 15.75169,58.26902 | from Hultsfred and from Jenny | Middle   |

The lines cross into Norway by Kornsjø and Charlottenberg (middle), Storlien and Riksgränsen (north), and into Finland at Haparanda (north). Each gets a short route of its own between the last stations on both sides, whose far end is an open end for the next country.
