# Sweden

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Sweden are in `data/egtre/pages/`: "Sweden", its list of obscure and sparse services by region, and "Sweden - General Information".

The plan was proposed by the AI on 28 December 2026. All 3 parts are entered and approved.

**Size:** 249 old routes, as the admin gave them. **3 parts, in this order**, each touching a finished one. The regular lines are an estimate from the timetable's station network, without [junctions], museum lines and lines for excursions, so expect some 80 to 105 routes in each.

|     | Part                                                                                              | Regular lines | Area        |
| --- | ------------------------------------------------------------------------------------------------- | ------------- | ----------- |
| 1   | South: Skåne, Blekinge, Halland, Kronoberg, Kalmar, Jönköping, Gotland                            | 40            | `SE-south`  |
| 2   | Middle: Västra Götaland, Värmland, Örebro, Östergötland, Södermanland, Västmanland                | 48            | `SE-middle` |
| 3   | North: Stockholm, Uppsala, Dalarna, Gävleborg, Västernorrland, Jämtland, Västerbotten, Norrbotten | 54            | `SE-north`  |

- Prepare a part with `lab init SE ai-routes/data/gtfs/se <area>`. The local database is set to part 3.
- Each area is its län joined, from Nominatim.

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
- **Värmlandstrafik's trains are in it twice.** Count them without the doubles. The other operators' are not.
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

## Part 2: the middle

101 routes, entered on 28 and 29 December 2026: 83 regular, 5 special and 13 heritage, 1 of them with incomplete track. All were approved on 29 December 2026. EGTRE, the timetable, the atlas (maps 5, 6 and 8), museum and narrow-gauge track in OSM, "Tågsommar" 2026 and the web were gone through. Two of them, Halden - Ed and Kongsvinger - Charlottenberg, are in `NO.json`.

### Where lines are split

- **Göteborg C:** the routes end at the platforms above ground, also for the trains that use the underground ones since 13 December 2026. The tunnel has a note. **Olskroken [junction]** and **Sävenäs [junction]** are there for the few trains from Malmö that run past Göteborg C, with a route from Liseberg.
- **Öxnered** has a west and a south junction, with a route on each side of the triangle. **Skälebol [junction]** is where the line to Norway leaves.
- **Laxå** has a north and an east junction, for the trains between Karlstad and Hallsberg, which pass the station by.
- **Hallsberg:** two ways lead south, and come together at **Skymossen [junction]**. Most trains use the western one, from **Hallsberg [west junction]**. No switch joins the two lines there, so their ends lie straight across from each other.
- **Hovsta [junction]**, north of Örebro C, is where the lines to Frövi and Arboga part.
- **Valskog, Rekarne, Kolbäck and Västerås [junction]** are where the lines around Mälaren part. The first two are [junctions] as well, away from the stations.
- **Katrineholm** has a west and a south junction, with the curve between them that one train a week uses. **Åby [junction]** is where the lines to Katrineholm and Nyköping part, north of Norrköping.
- **Järna** has a south junction, where the lines from Flen and Nyköping join, and a north one, where the line to Södertälje Syd and the one to Södertälje Hamn part.
- **Nykroppa [junction]** is where the lines from Kil and Kristinehamn join. **Snyten [junction]** is where the museum railway to Kärrgruvan and the line to Ängelsberg leave.
- **Ställdalen - Grängesberg** has two routes of one name since 30 December 2026: by Silverhöjden, which nearly every train takes, and by Hörken, with probably one train on weekday evenings and all of them from 24 July to 1 August 2027. The one by Silverhöjden has to start on the eastern track at Ställdalen: from the others the search goes by Hörken.
- **For a museum line alone:** Munkedal and Läggesta, like Bor in part 1.
- **Stenungsund** splits Uddevalla C - Göteborg C only while the southern half is hidden (decided on 29 December 2026).

### Types decided

- **Regular, on few days:** Kristinehamn - Nykroppa [junction] - Ställdalen, with trains on Sundays, from 20 February 2027 again.
- **Regular, with limited service:** Kil - Nykroppa [junction], which trains from Falun used on most Sundays of 2026, and those to Falun hardly ever (decided on 29 December 2026).
- **Special, for diversions:** Laxå - Laxå [north junction]. The two trains in 2027 are provisional.
- **Special, for excursions:** the lines from Flen [junction] and Nyköping [junction] to Nyköping Södra and on to Oxelösund, with trains of Sörmlands Veteranjärnväg, and Ängelsberg - Snyten [junction], which has diversions too.
- **Under repair, incomplete track:** Stenungsund - Göteborg C. OSM has the track past Brunnsbo as under construction, until trains run again in March 2027.
- **Heritage & tourist:** Kärrgruvan - Snyten [junction], Bengtsfors - Mellerud, Munkedals nedre - Munkedals hamn, Brobacka - Anten - Gräfsnäs, Skara - Lundsbrunn, Ryttaren - Ryttarens mosse, Vadstena - Vadstena Folkets Park, Pershyttan - Nora - Järle, Läggesta nedre - Mariefred, Läggesta nedre - Taxinge-Näsby and Lakvik - Risten.

### No routes for

- **Arboga - Frövi** by Fellingsbro: diverted trains used it in 2026, and no days are known for 2027.
- **Goods lines:** Strömtorp - Karlskoga, Kimstad - Finspång, Alvhem - Lilla Edet, Karlstad - Skoghall, Daglösen - Filipstad, Kumla - Kvarntorp, Folkesta - Nybybruk and the port line in Göteborg. No excursions were found on the first four, in two searches each.
- **Without trains:** Järle - Ervalla, Grundbro - Åkers styckebruk, and Munkedal - Lysekil, whose track isn't in our data. The state decided in early 2026 to maintain the line to Lysekil again, if it gets the money.
- **Rail bikes:** Bengtsfors - Årjäng, Åmål - Svanskog, Vadstena Folkets Park - Fågelsta and Västra Centralbanan south of Falköping.
- **Museum railways:** Frövi (0.9 km, no trains in 2026 for lack of staff) and Forsvik (0.5 km). At Hagfors our data has no track.
- **Curves:** Nykroppa south, Kolbäck, and two at Gamlestaden.
- **Yards, ports and works sidings** have notes by place, and were not searched for by name.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **March 2027:** the track past Brunnsbo in OSM. Then find the path of Stenungsund - Göteborg C again. With trains running through, the split at Stenungsund may go.
- **Spring 2027:** the running days of the museum railways, and whether Bengtsfors - Mellerud goes on.
- **June 2027:** the data of SJ, Mälartåg, Tåg i Bergslagen and Östgötatrafiken for the second half of the year.
- **2031:** the new double track from Hallsberg to the south, which replaces both ways to Skymossen.

## Part 3: the north

95 routes, entered on 29 December 2026: 75 regular, 1 of them inactive, 12 special, 4 of them inactive, and 8 heritage. 11 of them came with the diversions of 30 December. All were approved on 29 December 2026. Kopperå - Storlien and Bjørnfjell - Riksgränsen are in `NO.json`. EGTRE, the timetable, the atlas (maps 1, 2, 5 and 6), museum and narrow-gauge track in OSM, "Tågsommar" 2026 and the web were gone through.

### Where lines are split

- **Järna - Södertälje Syd** has two routes of one name, as the station has two levels: long-distance trains use the upper one, commuter trains the lower one, from where they go on to Södertälje hamn. The admin is fine with both having the same name (29 December 2026). **Södertälje hamn** splits for the line to Södertälje centrum.
- **Södertälje Syd [west junction] - [north junction]** (Special, "Diversions", entered on 30 December 2026) is the curve that trains between Eskilstuna and Stockholm take from 5 to 9 May 2027. It passes beside the station, so the line from Läggesta and the one to Södertälje hamn split at its ends.
- **Flemingsberg** is where the lines from Södertälje by Tumba and from Södertälje Syd come together, and **Älvsjö** where the one from Nynäshamn joins.
- **Stockholm C and Stockholm City:** the tunnel of the commuter trains has routes of its own, from Stockholms södra and from **Tomteboda [junction]** to Stockholm City. The lines of the other trains end at Stockholm C.
- **Skavstaby [junction] and Myrbacken [junction]** are where the lines by Märsta and by Arlanda C part, and **Arlanda [junction]** where the Arlanda Express leaves for its own two stations.
- **Djursholms Ösby and Roslags Näsby** split Roslagsbanan, and **Igelboda** Saltsjöbanan. The closed end Slussen - Saltsjö-Järla is inactive, drawn along OSM's line under construction, which is not on our map.
- **Strömsbro [junction]**, 2.7 km from Gävle C, is where the lines to Ockelbo and Sundsvall part. **Gävle [junction]**, 1 km from Gävle C, is where the line past the station leaves the one to Storvik. **Söderhamn [west junction]** and **[north junction]** are the ends of the curves to Kilafors. **Storvik, Ockelbo, Avesta Krylbo, Borlänge C and Ludvika** split at the stations.
- **Morastrand - Mora** is a route of its own, as not all trains go on to Morastrand.
- **Ånge** has **Ovansjö [junction]** and **Moradal [junction]** around it, for the night trains that pass it by. The line from Ljusdal comes into the station from the east, by a loop of 5 km. The search prefers the way in from the west, which only freight trains use, so its route has to start on the southern track at Ovansjö.
- **Sundsvall** has a west, a north and an east junction, and **Vännäs** a north and an east one, with a route on each side of the triangle.
- **Buddbyn [junction]** is where the lines to Gällivare and Haparanda part, and **Kiruna [east junction]** where trains turn off for the station, at which they reverse. The curve past it runs between **Kiruna [north junction]** and **[south junction]**.
- **Inlandsbanan** is split at Brunflo, Östersund Västra, Storuman (for the line to Lycksele) and Arvidsjaur (where the trains reverse).
- **Forsmo [junction]** is where the line to Ådalsliden leaves the old main line Bräcke - Vännäs.
- **For a museum line alone:** Falun C and Gammelstad.

### Types decided

- **Regular, on few days:** Avesta Krylbo - Storvik, with trains from Friday to Sunday.
- **Regular, night trains only:** Moradal [junction] - Ovansjö [junction].
- **Regular, replaced by buses:** Kopperå - Storlien, until 14 March 2027.
- **S-Bahn** is the tag of the lines around Stockholm that only commuter trains use (the admin agreed on 29 December 2026).
- **Special, for diversions:** Gävle [junction] - Strömsbro [junction] (22 and 23 May 2027), Storvik - Ockelbo, Sundsvall [west junction] - Sundsvall [north junction], and Bräcke - Forsmo [junction] - Vännäs.
- **Special, for excursions:** Ådalsliden - Forsmo [junction], with one train a year to the Urkult festival, which also uses the line from Bräcke, and Storuman - Lycksele, with a steam train in September.
- **Inactive, for diversions of 2026:** Kilafors - Söderhamn [west junction] with its curves to Söderhamn and Söderhamn [north junction], and the curve past Kiruna. No days are known for 2027.
- **Heritage & tourist:** Inlandsbanan (4 routes), Uppsala östra - Faringe, Svartbäcken Nedre - Jädraås, Grycksbo - Falun C and Gammelstad - Karlsvik. Inlandsbanan has had nothing but tourist trains since the early 1990s, beside the night trains to Röjan in winter, which are for skiers (the admin agreed to the type on 29 December 2026).

### No routes for

- **Hällnäs - Lycksele:** no trains since December 2022. They are to return once the line is electrified.
- **Goods lines:** Örbyhus - Hallstavik, Repbäcken - Malung, Mora - Älvdalen, Ådalsliden - Hoting, Västeraspby - Långsele, Mellansel - Örnsköldsvik, Bastuträsk - Skelleftehamn, Älvsbyn - Piteå, Umeå - Holmsund, the ore lines to Svappavaara, Vitåfors and Aitik, and Värtabanan. On Mellansel - Örnsköldsvik the local railway society has run trips, but no dates were found. A single train with guests went to Skellefteå on 29 May 2026.
- **Umeå - Dåva:** the first part of Norrbotniabanan, open for freight trains since December 2026.
- **Without trains:** Orsa - Furudal, which the atlas marks for heritage trains (two searches found none), Arvidsjaur - Jörn, which is being cleared for use again, and Malung - Malungsfors.
- **Rail bikes:** Dellenbanan (Ljusdal - Hudiksvall), whose heritage railbus has waited for repairs since before 2025, and Svartvik. Morjärv - Karungi - Haparanda and Vansbro - Mora are not in our data as through lines.
- **Museum railways:** Galtströmståget (2 km), as no running days were found and its bridge is being rebuilt, and Landabanan (under 1 km). The museum at Gävle has a railbus on its branch in summer, a ride for its visitors.
- **Trams:** Tvärbanan, Nockebybanan and Lidingöbanan.
- **Yards, ports and works sidings** have notes by place, and were not searched for by name.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **March 2027:** whether trains run between Trondheim and Storlien again.
- **June 2027:** the data of SJ, Mälartåg, Tåg i Bergslagen, X-trafik, Norrtåg and the Arlanda Express for the second half of the year, and the days of Inlandsbanan.
- **September 2027:** where the trains turn while Sundsvall C is closed, and whether some take the curve past it.
- **December 2027:** Saltsjö-Järla - Henriksdal, and in 2028 the rest to Slussen.

## Open ends

All that lie inside Sweden are joined, and Malmö Hyllie, left by Denmark, is as well. The four at the Norwegian border were joined with Norway, and Tornio with Finland. None are left.

The lines cross into Norway by Kornsjø and Charlottenberg (middle, made), Storlien and Riksgränsen (north), and into Finland at Haparanda (north). Each gets a short route of its own between the last stations on both sides, whose far end is an open end for the next country.
