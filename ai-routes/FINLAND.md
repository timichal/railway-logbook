# Finland

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Finland are in `data/egtre/pages/`.

Made in one session, as a whole, on 29 December 2026: 95 routes, 66 regular, 26 special and 3 heritage. All are approved. Haparanda - Tornio, the one across the border, was made with Sweden and is approved too. EGTRE, the timetable, the record of the trains run since 2022, the calendar of the museum trains, the atlas (maps 2, 3, 6 and 7), narrow-gauge track in OSM and the web were gone through. Its leftover track is in `FI.track-notes.json`.

## The timetable

- `data/gtfs/fi` holds the passenger trains of the national feed (Fintraffic), version of 29 December 2026, to 11 December 2027: https://rata.digitraffic.fi/api/v1/trains/gtfs-passenger.zip. Its licence is believed to be CC BY 4.0, which asks for credit, but was not checked.
- Made with `node ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/fi <zip>`. It lists the points that trains pass without a stop too, and has no replacement buses.
- Trains were counted on Wednesday 20 January, Saturday 24 and Sunday 25 April 2027, and those to Rauma in October 2027.
- **The excursions** come from two sources: Fintraffic's open data on every train run (https://www.digitraffic.fi/en/railway-traffic/, train type MUS and the museum operators), and the calendar https://museojunat.fi. The first has the days, the stops where passengers could get on or off, and the turns made empty.
- kmoy.fi (expired certificate) and sjk.fi (error 503) could not be read.

## Look out for

- **Rauma keskusta - Kokemäki** gets passenger trains on 26 April 2027, after almost 40 years. A lorry damaged a railway bridge at Rauma on 10 December 2026.
- **Leppävaara - Karis** has no trains from 28 June to 1 August 2027, because of works. In 2025 and 2026, VR ran a summer train between Riihimäki and Hanko during the same closure, with the rolling stock it left over. The closure of 2027 is planned as the last. VR has not announced the train for it, and for 2026 it did so only in April.
- **Turku satama - Turku** is to be replaced by a new line and station in late 2027.
- **Hanko - Karis** has fewer trains from 2 August 2027.
- **Porvoo - Olli** was closed from 23 October 2024 to 1 May 2026. The museum trains of 2025 went only to Nikkilä.
- **Excursions turn empty:** at Hangonsaari beyond Uusikaupunki Kalaranta, at Sköldvik beyond Olli, and at Lapaluoto beyond Raahe. A stop in the record there doesn't mean that passengers got off.

## Where lines are split

- **Joensuu** is the end of the lines to Viinijärvi and Nurmes, which part 1 km north of it.
- **Oulu** and **Rovaniemi** are splits, though no line leaves there: Oulu as the main station, like Trondheim S, and Rovaniemi as one train a day goes on, like Dal (decided on 29 December 2026).
- **Röyttä - Tornio** shares 0.7 km of track with Haparanda - Tornio, without a [junction] where they part, 2 km from Tornio (decided on 29 December 2026).
- **[junction]s out of the stations:** Karis (2.9 km), Seinäjoki (3.3 km), Oulu (3.6 km), Kytömaa (3 km from Kerava), Hakosilta (10 km from Lahti), Laurila, Lielahti, Huutokoski, Vuokatti, Raisio, Tuomioja and Kerava. Raisio, Laurila, Kytömaa, Hakosilta and Lielahti have no station that trains call at.
- **Hyvinkää [junction]**, 0.4 km from Hyvinkää, is where the line to Karis joins. From there to the station trains reverse, and the summer train called at the railway museum instead.
- **Triangles:** Tornio, Tornio-Itäinen and Tornio [junction], and Jakobstad-Pedersöre with its north and south junctions. Each side is a route.
- **For a museum or excursion line alone:** Humppila, Kovjoki (closed station), Kokkola, Kemi, Jämsä, Raisio and Tuomioja.
- **No split** at Iisalmi, Ylivieska, Lahti, Toijala, Jyväskylä, Parikkala and Kouvola but at the station itself: the lines there run in on tracks of their own.
- **Left whole** at Kuopio, Mikkeli, Kajaani and Lappeenranta, where only some of the trains end.

## Types decided

- **Regular:** every line in the timetable, also Kolari - Tornio [junction] and Rovaniemi - Kemijärvi with one night train a day.
- **Regular, with the tag S-Bahn:** Huopalahti - Hiekkaharju, the ring line by the airport, as in Stockholm (decided on 29 December 2026).
- **Special, daily in summer:** Karis [junction] - Hyvinkää [junction]. The tag stays until May 2027, when it should be known whether VR's summer train runs again. If not, only "Excursions" is left (decided on 29 December 2026).
- **Special, for excursions:** the other 25. All had them in more than one year, the last in 2025 or 2026. None were found for 2026 at Kontiomäki - Vuokatti - Nurmes, Lahnaslampi, Kuusankoski and between the two junctions of Jakobstad-Pedersöre.
- **Heritage & tourist:** Kerava [junction] - Porvoo, Humppila - Jokioinen and Riksåttan - Kovjoki. The first is one route, though freight trains use it as far as Olli (decided on 29 December 2026).

## No routes for

- **Excursions in a single year, or none since 2024:** Kemijärvi - Patokangas, Juurikorpi - Hamina, Varkaus - Kommila, Suonenjoki - Yläkoski, the curve at Iisalmi, the south side of the triangle at Tuomioja and the harbour of Suolahti (all 2026), Pietarsaari - Alholma, Kajaani - Lamminniemi and Mäntyharju - Ristiina (2025), Joensuu - Ilomantsi, Säkäniemi - Niirala, Kontiomäki - Vartius, Murtomäki - Talvivaara, Pyhäkumpu and Vuonos (2024), Kontiomäki - Pesiökylä and Luumäki - Vainikkala (2023).
- **The line past Tampere** by Järvensivu and **the curve past Riihimäki:** excursions passed them on single days in several years. Notes only (decided on 29 December 2026).
- **Closed:** Seinäjoki - Kaskinen, since 14 September 2024, which is not in our data, and Rantasalmi - Savonlinna.
- **To Russia:** no passenger trains since March 2022.
- **Under 1 km, or inside a park:** Robert Sands Järnväg, the Finnish Bell Museum, Ahvenusjärvi, the boat railways, the steam park at Haapamäki and Linnanmäki.
- **Light rail:** line 15 and the lines to Laajasalo in Helsinki have notes. The trams, the metro and the tramway of Tampere have none, as they are not in our data.
- **Yards, ports and works sidings** have notes by place, and were not searched for by name.

## To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **May 2027:** the running days of the museum railways and of VR's summer train, and the trains to Rauma.
- **October 2027:** the new line to the harbour at Turku.
- **December 2027:** the lines that had excursions last in 2025, and those that had them in 2026 for the first time: a second year makes a route.

## Open ends

None. Tornio is joined with the route from Haparanda.
