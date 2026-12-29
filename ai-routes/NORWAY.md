# Norway

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Norway are in `data/egtre/pages/`: "Norway", "Norway - Lines with Obscure or Sparse passenger services" and the general ones.

Made in one session, as a whole, on 29 December 2026: 70 routes, 61 regular, 3 special and 6 heritage. All were approved on 29 December 2026. The four across the Swedish border (Halden - Ed, Kongsvinger - Charlottenberg, Kopperå - Storlien and Bjørnfjell - Riksgränsen) were made and approved with Sweden and are in `NO.json` too. EGTRE, the timetable, the atlas (maps 1, 2, 4 and 5), museum and narrow-gauge track in OSM and the web were gone through. Its leftover track is in `NO.track-notes.json`.

## The timetable

- `data/gtfs/no` holds the trains of the national feed (Entur), version of 29 December 2026: https://storage.googleapis.com/marduk-production/outbound/gtfs/rb_norway-aggregated-gtfs-basic.zip. Its licence is believed to be NLOD, which asks for credit, but was not checked.
- Made with `node ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/no <zip>`, then `node ai-routes/tools/norwegianFeed.mjs ai-routes/data/gtfs/no`. The feed lists replacement buses as trips of the train lines: the second tool turns them into buses, and drops the trains that never call in Norway.
- **The summer is not in it.** Vy and Go-Ahead end between 21 and 26 April 2027, Flytoget on 1 May, SJ Nord on 16 May and the trains to Stockholm on 4 April.
- Trains were counted on Wednesday 17, Saturday 13 and Sunday 14 March 2027, and on 20, 23 and 24 January where buses run from 25 January on.
- `lab todo` and `linkGaps.mts` still list three links in Sweden, as the feed has the trains that go on there.
- **Works:** https://www.banenor.no/reise-og-trafikk/aktuelt-for-reisende/buss-for-tog/ lists the closures of the whole year. The long ones are in the notes. For a week in November 2027 (1 to 7) there are no trains between Grong and Bodø, which is in no note.
- jernbane.net and go-aheadnordic.no could not be read automatically.

## Look out for

- **Vy lacks trains:** from 25 January 2027 until summer, possibly until December, buses run on weekdays between Mysen and Rakkestad, Dal and Jessheim, Årnes and Kongsvinger, and Kongsberg and Mjøndalen.
- **Støren - Ler** has neither trains nor buses in the timetable from 1 April to at least 16 May 2027, and Bane NOR lists no works. Unexplained.
- **Trondheim - Storlien:** buses until 31 January by the operator, while the timetable has all the trains only from 15 March.
- **Parallel ways** (EGTRE's page on obscure services): trains that don't stop in between take the tunnels Oslo S - Lillestrøm, Oslo S - Ski and Sandvika - Lysaker, and the new line Asker - Sandvika. At Djupvik, trains may take either the line by the closed station or the tunnel past it. At Katterat EGTRE says the same, but every train in the timetable calls there.

## Where lines are split

- **Oslo S**, the capital's main station, splits the line through the city.
- **Etterstad [junction]**, 2.2 km from Oslo S, is where the lines to Gjøvik and through the Romeriksporten tunnel part, on one switch. The old line to Lillestrøm has its own tracks 63 m to the side there, and runs on them into Oslo S (decided on 29 December 2026).
- **Loenga [junction]**, 1 km from Oslo S, is where the old line to Ski and its tunnel part. Without it both would have the same two ends, and the search would take the tunnel for both.
- **Sandvika** has no [junction], though the old line to Lysaker and the tunnel part 0.8 km out: each runs into the station on its own track (decided on 29 December 2026).
- **Katterat** splits Narvik - Bjørnfjell, though no line leaves there: all trains to Sweden go by the station, and in one piece the search takes the tunnel past it (decided on 29 December 2026).
- **Leirsund and Lindeberg** split the high-speed line to the airport and the old one, which run side by side before and after. **Kløfta [junction]**, 2.7 km from Kløfta, is where they part for good, to meet again at Eidsvoll.
- **Dal** splits the old line, though no line leaves there: beyond it one train a night runs, only towards Eidsvoll, and the admin wants a split for so different a service (decided on 29 December 2026).
- **Alna and Grefsen** are the ends of the freight line that excursion trains use.
- **Hjuksebø [junction]** is where the lines to Kongsberg, Nordagutu and Notodden meet.
- **Marienborg** splits the line at Trondheim for the trains to Lerkendal.
- **Trondheim S** is a split too, though trains run through and no line leaves there: the admin wants one, as at Aalborg (decided on 29 December 2026).
- **Porsgrunn and Steinkjer:** no line leaves there. In one piece, the search takes Skien - Drammen by Nordagutu, and finds no path for Hell - Bodø. Each is where local trains end.
- **For a museum line alone:** Arna, Vikersund, Sørumsand and Grovane.
- **Left whole** at Voss, Kongsberg, Lillehammer and Røros, where only some of the trains end.

## Types decided

- **Regular:** Flåm - Myrdal, with trains every day of the year to a village, though most passengers are tourists. Narvik - Katterat - Bjørnfjell and Åndalsnes - Dombås have tourist trains beside the ordinary ones.
- **Regular, on weekdays only:** Marienborg - Lerkendal, Nordagutu - Skien and Notodden - Hjuksebø [junction].
- **Special, for excursions:** Elverum - Kongsvinger (2023 and 2025) and Grefsen - Alna (2018, 2019 and 2025). The last ones found were in 2025, and none are known for 2026 or 2027.
- **Special, for diversions and excursions:** Hønefoss - Roa.
- **Heritage & tourist:** Krøderen - Vikersund, Midttun - Garnes, Røyknes - Grovane, Løkken - Fannrem, Sørumsand - Fossum and Rjukan - Mæl. The last had only three days with free trains in 2026.

## No routes for

- **Rakkestad - Sarpsborg:** no passenger trains since 15 June 2003, nor excursions found.
- **Notodden - Tinnoset:** one train with invited guests ran to Lisleherad on 21 May 2026, after that part was renewed. No public trains were found.
- **Garnes - Tunes:** EGTRE has museum trains on one day a year in September, the operator none.
- **Freight lines:** Kongsberg - Flesberg, Hønefoss - Hen, Porsgrunn - Brevik, Voss - Palmafoss and the port lines.
- **Without trains:** Nelaug - Simonstad, Fannrem - Bårdshaug, and Kirkenes - Bjørnevatn, whose mine closed in 2015. Lerkendal - Leangen has only empty trains.
- **Rail bikes:** Sira - Flekkefjord. Those at Veggli, Ålgård, Kragerø, Namsos and Dokka are not in our data.
- **Under 1 km, or inside a museum:** Lommedalsbanen (about 0.7 km on our map; the admin is fine with a note, 29 December 2026), the railway museum at Hamar, the mine train at Kongsberg, the cannon museum at Møvik, and Skulerud, where track is being laid.
- **Light rail:** Bybanen in Bergen. The trams and the metro of Oslo have no notes, as they are not in our data.
- **The second tubes** of the Blix and Ulriken tunnels, and the tunnel that trains on the old line from Ski take into Oslo S.
- **Yards, ports and works sidings** have notes by place, and were not searched for by name.

## To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Spring 2027:** the running days of the museum railways, and trains to Lisleherad.
- **June 2027:** a new version of the feed, for the summer.

## Open ends

None. The four at the Swedish border are joined.
