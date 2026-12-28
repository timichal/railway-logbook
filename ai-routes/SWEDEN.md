# Sweden

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Sweden are in `data/egtre/pages/`: "Sweden", its list of obscure and sparse services by region, and "Sweden - General Information".

The plan was proposed by the AI on 28 December 2026. Nothing is entered yet.

**Size:** 249 old routes, as the admin gave them. **3 parts, in this order**, each touching a finished one. The regular lines are an estimate from the timetable's station network, without [junctions], museum lines and lines for excursions, so expect some 80 to 105 routes in each.

|     | Part                                                                                                     | Regular lines | Area        |
| --- | -------------------------------------------------------------------------------------------------------- | ------------- | ----------- |
| 1   | South: Skåne, Blekinge, Halland, Kronoberg, Kalmar, Jönköping, Gotland                                   | 40            | `SE-south`  |
| 2   | Middle: Västra Götaland, Värmland, Örebro, Östergötland, Södermanland, Västmanland                       | 48            | `SE-middle` |
| 3   | North: Stockholm, Uppsala, Dalarna, Gävleborg, Västernorrland, Jämtland, Västerbotten, Norrbotten        | 54            | `SE-north`  |

- Prepare a part with `lab init SE ai-routes/data/gtfs/se <area>`. It was tried for `SE-south` and works, so the local database is ready for part 1.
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

## Look out for

- **Night trains and winter sports trains** take ways of their own on some days, such as the lines that avoid Ånge, Vännäs and Göteborg C. EGTRE's "Sweden" page lists them by number (SE27/1 and on), with the days in 2027.
- **Closures** (EGTRE's general page): Göteborg - Stenungsund until 14 March 2027, Uddevalla - Strömstad, whose last section was to reopen on 13 December 2026, Uppsala - Sala from 10 to 30 July 2027, and Bjärka-Säby - Västervik from December 2027 for a year.
- **Saltsjöbanan** is closed at its Stockholm end: Saltsjö Järla - Henriksdal until 2027, Henriksdal - Slussen probably until 2028. It and Roslagsbanan are suburban railways apart from the national one, so they are routes like any other (`BRIEF.md`, section 1).
- **Bengtsfors - Mellerud** (Dal-Västra Värmlands Järnväg): tourist trains that may end from 2027.
- **Museum lines:** the yearly guide "Tågsommar" (tagsommar.se) has links to most. OSM has the most narrow-gauge and museum track in Kalmar län, Västra Götaland, Uppsala län, Jönköpings län and Skåne.
- **The atlas** (maps 1, 2, 5, 6 and 8, and 41 for Skåne) is of October 2023.

## Open ends

| End          | Point             | The line that ends there         | For part |
| ------------ | ----------------- | -------------------------------- | -------- |
| Malmö Hyllie | 12.97585,55.56277 | from Københavns Lufthavn Kastrup | South    |

The lines cross into Norway by Kornsjø and Charlottenberg (middle), Storlien and Riksgränsen (north), and into Finland at Haparanda (north). Each gets a short route of its own between the last stations on both sides, whose far end is an open end for the next country.
