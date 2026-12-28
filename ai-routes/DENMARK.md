# Denmark

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Denmark are in `data/egtre/pages/`, the general one last edited on 16 December 2026.

Made in one session, as a whole, on 28 December 2026: 110 routes, 11 of them for museum and excursion trains. All were approved that day. The two across the German border, from Padborg and Tønder, were made with Schleswig-Holstein and are in `DK.json` too. Its leftover track is in `DK.track-notes.json`.

## The timetable

- `data/gtfs/dk` holds the trains of the national feed (Rejseplanen), version of 23 December 2026, made with `mergeFeeds.mjs`: `node ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/dk --rail=24689_0,23613_0 <GTFS.zip>`. The source is to be credited (Rejseplanen).
- **It ends on 24 March 2027**, so the summer is not in it.
- It has every operator: DSB with the S-tog, Lokaltog, Nordjyske Jernbaner, Midtjyske Jernbaner, the Øresund trains and Snälltåget, and the light rail of Aarhus, whose stations have "(Letbane)" in the name. The trains of GoCollective went to DSB on 1 September 2026.
- Trains were counted on 27, 30 and 31 January 2027. Næstved - Nykøbing F was counted in March, as buses run on a part of it until 31 January.
- `lab todo` and `linkGaps.mts` still list links in Sweden and Norway, as the feed has the trains that go on there.
- **Museum trains:** the yearly booklet "Togsommer" of Dansk Jernbane-Klub (togsommer.dk, PDF) has nearly all of them, with dates.
- tv2east.dk refuses automated reading: don't fetch it.

## Where lines are split

- **Sydhavn [junction]**, 2.6 km from København H, is where the lines to København Syd and the airport part. The airport line has no platform at Sydhavn.
- **Kalvebod [junction]** is where the line from København Syd joins the one to the airport.
- **København Syd** has two levels and two end points, one on each pair of lines.
- **Danshøj** is a station on two levels: all routes end where the tracks cross.
- **Køge Nord - Ølby** is there twice, on the high-speed line's side and on the S-tog's. At Køge Nord their platforms are some 150 m apart. The admin wants both, as they are very distinct (decided on 28 December 2026).
- **Kværkeby [junction]** and **Roskilde [junction]** are where the high-speed line and the line to Tølløse leave the old main line.
- **Taulov [junction] and Snoghøj [junction]** are two corners of the triangle at Fredericia.
- **Viby J** is where the light rail from Odder comes beside the main line. One route covers both from there to Aarhus H.
- **Aalborg [junction]**, 2.5 km south of the station, is there for the museum trains to Limfjorden.
- **Aalborg** is a split too, though no line leaves at the station: the admin wants one there, as it is an important city (decided on 28 December 2026).
- **No split** at Gilleleje, where all trains end and passengers change, nor at Vordingborg, Lystrup, Stenhus and Favrholm. Hedehusene and Handest are 0.6 and 0.8 km from the museum lines there.

## Types decided

- **S-Bahn** is the tag of the lines that only the S-tog uses. Where it runs beside other trains, on tracks of its own or not, the note says so.
- **Tram-train:** Odder - Viby J and Aarhus H - Grenaa, both railways before the light rail. The rest of Aarhus's light rail has a note (the admin agreed on 28 December 2026).
- **Regular, with buses for a time:** Næstved - Nykøbing F, until 31 January 2027, before the new Storstrøm Bridge opens.
- **Special:** Aalborg [junction] - Limfjorden, a freight line.
- **Heritage & tourist:** Vojens - Haderslev Vest, Gørlev - Høng, Bandholm Havn - Maribo, Nykøbing F - Gedser, Faaborg - Korinth, Vrads - Bryrup, Handest - Mariager, and the narrow-gauge Fem Ege - Hedehusgård, Oskar Jensens Bro - Blovstrød Hallen and Horsmosen - Stenvad Mosebrug.

## No routes for

- **Nykøbing F - Rødby Færge:** closed since 30 April 2021 and being rebuilt for the tunnel to Germany. It is to reopen around 2032.
- **Light rail, metro and trams:** the Greater Copenhagen Light Rail (Ishøj - Rødovre Nord since 26 October 2025, on to Lundtofte since 22 August 2026), Aarhus's line by Lisbjerg, Odense, København's metro.
- **Rail bikes:** Randers - Allingåbro, Skjern - Videbæk, Rødekro - Aabenraa, Nørre Nebel - Nymindegab, Tommerup - Assens.
- **Lemvig - Lemvig Havn** (Bjergbanen): no trains since about 2017, as the track needs to be renewed. Our data has the track only near Lemvig station.
- **Rides inside museums and parks:** Hanstholm, Hjerl Hede, Lille Vildmose, Legoland, Fårup Sommerland, Djurs Sommerland.
- **Yards, ports and works sidings** have notes by place, and were not searched for by name.

## Open ends

| End          | Point             | The line that ends there         | For part |
| ------------ | ----------------- | -------------------------------- | -------- |
| Malmö Hyllie | 12.97585,55.56277 | from Københavns Lufthavn Kastrup | Sweden   |

## To look at again

The routes carry their own dates: `lab rechecks`. Beside them:

- **February 2027:** whether the trains run over the new Storstrøm Bridge. The line moves onto new track, so Næstved - Nykøbing F needs new map data and a re-pick.
- **Spring 2027:** a new version of the feed, for the summer.
