# Germany

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Germany are in `data/egtre/pages/`: four general ones, and one for each Land.

The plan was proposed by the AI on 26 December 2026.

**Size:** 1,935 old routes, three times Czechia's. The finished big countries came out at 1.0 to 1.3 times their old number, so expect 2,000 to 2,500. The numbers below are the old routes that start in each part, counted in `railmap_prod` for this plan alone: they show how much work a part is, never what to enter.

**22 parts, in this order**, each touching a finished one. A Land with over about 130 routes is cut along its Regierungsbezirke, or its Landkreise where it has none.

|     | Part                                                                 | Old routes | Area                     |
| --- | -------------------------------------------------------------------- | ---------- | ------------------------ |
| 1   | Sachsen, east: Dresden, Meißen, Sächsische Schweiz, Bautzen, Görlitz | 70         | `DE-SN-east`             |
| 2   | Sachsen, west: Leipzig, Chemnitz, Zwickau, Erzgebirge, Vogtland      | 80         | `DE-SN-west`             |
| 3   | Brandenburg                                                          | 115        | `DE-BE-BB`               |
| 4   | Berlin                                                               | 69         | `DE-BE-BB`               |
| 5   | Mecklenburg-Vorpommern                                               | 70         | `DE-MV`                  |
| 6   | Sachsen-Anhalt                                                       | 83         | `DE-ST`                  |
| 7   | Thüringen                                                            | 66         | `DE-TH`                  |
| 8   | Bayern, north: Franken, Oberpfalz                                    | 117        | `DE-BY-north`            |
| 9   | Bayern, south-east: Oberbayern with München, Niederbayern            | 106        | `DE-BY-southeast`        |
| 10  | Bayern, south-west: Schwaben                                         | 41         | `DE-BY-southwest`        |
| 11  | Baden-Württemberg, south: Freiburg, Tübingen                         | 108        | `DE-BW-south`            |
| 12  | Baden-Württemberg, north: Stuttgart, Karlsruhe                       | 130        | `DE-BW-north`            |
| 13  | Rheinland-Pfalz and Saarland                                         | 126        | `DE-RP-SL`               |
| 14  | Hessen, south: Darmstadt with Frankfurt                              | 89         | `DE-HE-south`            |
| 15  | Hessen, north: Gießen, Kassel                                        | 50         | `DE-HE-north`            |
| 16  | Nordrhein-Westfalen: Arnsberg                                        | 108        | `DE-NW-Arnsberg`         |
| 17  | Nordrhein-Westfalen: Köln                                            | 66         | `DE-NW-Koeln`            |
| 18  | Nordrhein-Westfalen: Düsseldorf                                      | 96         | `DE-NW-Duesseldorf`      |
| 19  | Nordrhein-Westfalen: Münster, Detmold                                | 85         | `DE-NW-Muenster-Detmold` |
| 20  | Niedersachsen, west, with Bremen: up to about 9.5° E                 | 80         | `DE-NI-west`             |
| 21  | Niedersachsen, east: Hannover, Braunschweig, Göttingen, Lüneburg     | 110        | `DE-NI-east`             |
| 22  | Schleswig-Holstein and Hamburg                                       | 78         | `DE-SH-HH`               |

- **Berlin and Brandenburg are one area** (`lab init` once), entered in two parts like Praha and Středočeský kraj, as so many lines cross between them.
- **The Ruhr** lies in Arnsberg, Düsseldorf and Münster. Those parts follow each other closely, each leaving a table of open ends for the next.
- **Nordrhein-Westfalen takes longest for its size:** it had 71 of Germany's 165 old heritage and special routes.

Prepare a part with `lab init DE ai-routes/data/gtfs/de <area>`. Niedersachsen is cut by the Landkreise: those whose middle lies west of 9.5° E, and Bremen, are the west.

## The timetable

It is in `data/gtfs/de/`, made on 26 December 2026 from DELFI's file of 19 December, which covers 5 December 2026 to 31 March 2027:

`node ai-routes/tools/germanFeed.mjs ai-routes/data/gtfs/de ai-routes/data/gtfs/<date>_fahrplaene_gesamtdeutschland_gtfs.zip`

- It takes the trains alone. Buses that some Länder file as trains are left out by their operator, and the tram-trains of Saarbrücken and Nordhausen, filed as trams, are taken in. Those of Karlsruhe, Kassel and Chemnitz count as trains there.
- Many trains are in DELFI's file twice, as two Länder deliver them (nearly all of ODEG's around Berlin). The tool leaves one out. Trains that divide on the way (München's S1, the RB20 at Stolberg) count twice where their parts run together.
- `lab init` takes the links of an area alone, and leaves out those that end over some 30 km outside it.
- Some museum and tourist railways are in it (Molli, Mainschleifenbahn, Kasbachtalbahn), but only with their trains until March.

**No free feed of all Germany shows the summer.** So:

- Lines with trains in summer alone are missing from the feed and from `lab todo`. They come from EGTRE ("Other Sparse Services" on its main page lists many) and the operators. Look at the start of each part whether its Land or Verkehrsverbund has a feed for the whole year.
- Tags such as "Daily" rest on the winter: say so under "Unsure" where a summer difference is likely.
- **April 2027:** get DELFI's file again, make the timetable from it, and run `lab init` and `lab todo` for every finished part.

## Look out for

- **Long closures**, more than in any country so far: Berlin - Hannover until October 2027, much of the south of Baden-Württemberg from May to December 2027, Freilassing - Rosenheim from February to July, Quedlinburg - Stiege from April. EGTRE's general page lists them under "Temporary closures". Section 7 of `BRIEF.md` decides each, and the diversions give curves and links trains for a time.
- **Tram-trains** (Karlsruhe, Kassel, Saarbrücken, Chemnitz, Nordhausen): only where they have left the city's tram tracks, as in Austria.
- **The atlas** leaves out Germany's minor lines, so `lab leads` and `lab todo` count for more here.
- **The borders** to Poland, Czechia and Austria are made: 25 routes that start in Germany are in `DE.json`, and others in the neighbours' files. Start from their ends.

## The S-Bahn of Berlin and Hamburg

Decided on 26 December 2026:

- **In these two cities** the S-Bahn gets routes of its own, with the tag "S-Bahn", wherever it has its own tracks, also beside another line. It is a closed network on third-rail power, so its trains and the others can't normally use each other's tracks, and a ride on one is no ride on the other.
- **Where it shares its track** with other trains, as on Hamburg's line to Stade, there is one route, without the tag.
- **Every other S-Bahn** (München, Frankfurt, Stuttgart and so on) follows `BRIEF.md`: one route for all the tracks unless the ways part, as with Gdańsk's SKM. Wien's three routes with the tag are no precedent for more: they are 6 km in all, and lead to the S-Bahn's tunnel. Leipzig Hbf (tief) - Leipzig Nord and Leipzig-Gohlis - Leipzig Hbf (tief) have the tag for the same reason, as the ways part to the tunnel and the surface station (decided on 26 December 2026).
- **Splits:** the S-Bahn and the other lines each split for their own branches alone. Where one of them splits at a station where passengers can change between the two, the other splits there too. At a [junction], or a station only one of them serves, the other runs through. A station where they can change is no reason to split by itself, if neither line branches there.

## Sachsen, east

75 routes, entered and approved on 26 December 2026. EGTRE, the timetable, the atlas (map 50), museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **Leipzig - Dresden:** Zeithain [junction], where the line to Elsterwerda leaves, Weißig [junction] and Böhla [junction], between which the fast line cuts across to the line from Berlin, and Radebeul [junction], where the trains from Berlin reach the line through Coswig.
- **Großenhain [junction]** is where the link to Großenhain Cottbuser Bahnhof leaves the line from Berlin.
- **Arnsdorf** has three: west, north and the station itself, as the trains to Kamenz can pass it by the curve.
- **Horka** has the station on the line Cottbus - Görlitz, above the line Hoyerswerda - Węgliniec, which has no platforms there. Horka [north junction] is where the track to Rothenburg leaves, [south junction] where the curve from Hoyerswerda comes in, and Horka [junction] where that curve begins.
- **Kromlau [junction]** is where the Waldeisenbahn Muskau parts for Kromlau and for the Schwerer Berg.
- **Weißwasser** and **Freital-Hainsberg** are ends because a narrow-gauge railway starts there.
- **Radebeul [junction] - Radebeul-Naundorf** is a link that only diverted trains use.
- **Tharandt** is no end, though the S3 terminates there: the route runs on to Freiberg (Sachs), in the west.

### Types decided

- **The daily steam railways** Radebeul Ost - Radeburg, Freital-Hainsberg - Kurort Kipsdorf and Zittau - Oybin and Jonsdorf are Regular with the tag "Daily", as they run all year in the public timetable (decided on 26 December 2026). The same goes for the Harz, the Fichtelbergbahn, the Molli and Rügen, where they do too.
- **Dresden-Friedrichstadt - Dresden Hbf** is Regular: it is the usual way of the trains by Cossebaude, which the works at Dresden Hbf send to Dresden-Neustadt until at least December 2027 (decided on 26 December 2026).
- **Nossen - Kloster Altzella** had its first trains for five years in December 2025. The operator, Netzwerkbahn Sachsen, also runs Döbeln - Nossen, which is for the west.
- **The curve at Horka** towards Węgliniec lost its last regular train, the Kulturzug from Berlin, on 28 December 2025. The excursion trains to Rothenburg still use it, so it is part of their route.

### No routes for

- **Arnsdorf - Dürrröhrsdorf:** draisines for hire, https://www.sachsendraisine.de. The track is disused in OSM, so our map has none.
- **The museum track at Löbau**, 1.1 km with two platforms: no trains found, only rides on locomotives on the depot days in May.
- **Feldbahnmuseum Herrenleite:** passenger trains on its open days, on about 300 m.
- **Dresden's park railway**, and the one at Görlitz.
- **The curve Dresden-Plauen - Dresden Mitte** and the freight line past Dresden-Neustadt on the west: no trains in the timetable.
- **Neukirch West - Oberottendorf** and **Löbau - Niedercunnersdorf:** freight only. OSM says of the platforms at Niedercunnersdorf that special trains use them, but none was found.
- **The curve past Weißwasser Teichstraße**, between the lines to Kromlau and Bad Muskau: every train in the timetable of 2026 starts or ends at Teichstraße.
- **Knappenrode - Caminau**, the siding of the kaolin works, and the **mine railways** Schwarze Pumpe - Boxberg - Reichwalde: freight only.
- **Yards and works sidings** were not searched for by name.

### Left for the next parts

- **With the west:** Freiberg - Chemnitz, Riesa - Oschatz and - Döbeln, Döbeln - Nossen (excursions in 2025 and 2026: https://eisenbahn-um-nossen.de), the rest of the Zellwaldbahn (Freiberg - Großvoigtsberg, several times in 2026), and Nossen - Riesa.
- **With Brandenburg:** Cottbus - Weißwasser, Hosena - Ruhland, Knappenrode - Spremberg (freight), and Falkenberg - Riesa and - Glaubitz. EC and IC are diverted that way when the line by Elsterwerda is closed (two IC on 23 March 2027), so it will be Special with the tag "Diversions" and split the lines at Zeithain [junction] again.

`lab todo` lists all of these until then.

### Open ends

| End                | Point             | The line that ends there |
| ------------------ | ----------------- | ------------------------ |
| Freiberg (Sachs)   | 13.34457,50.90865 | from Freital-Hainsberg   |
| Riesa              | 13.28734,51.30953 | from Zeithain [junction] |
| Nossen             | 13.29320,51.06097 | from Meißen Triebischtal |
| Nossen             | 13.29321,51.06093 | from Kloster Altzella    |
| Weißwasser         | 14.63817,51.50540 | from Horka               |
| Hosena             | 14.01583,51.45477 | from Horka, from Kamenz  |
| Ruhland            | 13.87008,51.45528 | from Großenhain          |
| Elsterwerda        | 13.51647,51.45982 | from Großenhain          |
| Elsterwerda        | 13.51635,51.45983 | from Zeithain [junction] |
| Elsterwerda-Biehla | 13.51954,51.47215 | from Elsterwerda         |

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **December 2030:** a new line of 13 km between Weißwasser and Rietschen, round the open-cast mine, replaces 10 km of the old one.
- **December 2027:** whether trains ran to Niedercunnersdorf, or between the platforms of the museum track at Löbau.

## Sachsen, west

100 routes, entered and approved on 26 December 2026. EGTRE, the timetable, museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **Leipzig:** Hbf, Hbf (tief), Gohlis, Nord, Essener Straße, Messe, Wahren, Plagwitz, MDR and Engelsdorf. Leipzig-Paunsdorf [junction] is where the line round the east of the city meets the ones to Engelsdorf.
- **Leipzig-Leutzsch [junction]** is 0.8 km east of the station, where the lines to Markranstädt and Plagwitz are 80 m apart already.
- **Leipzig-Großzschocher [junction]** is where the link to Markkleeberg-Gaschwitz leaves the line to Zeitz.
- **Leipzig Hbf - Geithain** has its own track beside the line to Borsdorf (Sachsen) for 4.6 km, so it is one route. The same goes for Falkenstein - Zwickau Hbf beside the line from Werdau, for 3.4 km.
- **Herlasgrün [junction]** is 0.5 km west of the station, where the line to Falkenstein has a platform of its own on the curve, about 70 m from the main line.
- **Delitzsch [junction]** is where the curve to Delitzsch unt Bf leaves the line from Halle, 0.9 km west of Delitzsch ob Bf. The S9 runs over the curve twice a day.
- **Werdau** has a triangle south of the station, whose corners are Werdau [north], [east] and [south junction].
- **Chemnitz:** the tram-trains are routes as far as the tram tracks, to Chemnitz-Altchemnitz [junction] from Stollberg and to Chemnitz Süd [junction] from Aue. Niederwiesa - Hainichen has the tag as well, as only the City-Bahn runs there. The City-Bahn's 0.35 km between Chemnitz Süd [junction] and the tram network are left out.
- **Wünschendorf (Elster) [junction]** is where the line from Greiz joins the one from Weida to Gera.
- **Regis-Breitingen** splits Neukieritzsch - Gößnitz, as the Kohlebahn from Meuselwitz ends beside the station.
- **Nebitzschen** splits the Döllnitzbahn, though the lines to Glossen and Kemmlitz part 0.46 km west of it.

### Types decided

- **The Fichtelbergbahn** (Oberwiesenthal - Cranzahl) is Regular with the tag "Daily", as the steam railways in the east. **The Döllnitzbahn** is Regular with "Weekdays" as far as Glossen, for its trains on schooldays, and Heritage & tourist to Kemmlitz, where only steam trains go (decided on 26 December 2026).
- **Excursions:** Döbeln - Nossen, Freiberg - Großvoigtsberg, Brand-Erbisdorf - Berthelsdorf, Marienberg - Pockau-Lengefeld, Adorf - Zwotental, Glauchau-Reinholdshain - Wolkenburg and Schwarzenberg - Annaberg-Buchholz Süd all had trains in two years or more.
- **Leipzig-Wahren - Leipzig Essener Straße** is inactive: ICE trains between Erfurt and Leipzig were diverted that way from 28 March to 16 April 2026.
- **Gößnitz - Werdau** is closed for rebuilding, with buses. The timetable has the trains back from 1 February 2027, and DB said on 16 December 2026 that it will be 20 February.

### No routes for

- **Diversions without dates**, which only EGTRE names: Leipzig-Heiterblick - Leipzig-Stötteritz, Leipzig-Mockau - Rackwitz (line 6388), Leipzig-Leutzsch and Leipzig-Wahren - Leipzig Messe by Wiederitzsch, and the curve Kyhna - Zschortau.
- **Motor trolleys and draisines:** the Wernesgrüner Schienen-Express (Schönheide Süd - Hammerbrücke), the Brückenbergbahn in Zwickau, whose trains are a trolley with trailers, and the Muldentalbahn beyond Wolkenburg.
- **Eilenburg - Bad Düben - Pretzsch** and **Beucha - Trebsen:** freight. No special train was found in 2025 or 2026.
- **Closed lines:** Olbernhau-Grünthal - Neuhausen (December 2023, and the towns want a cycle path), Narsdorf - Rochlitz, Brand-Erbisdorf - Langenau, Großvoigtsberg - Kloster Altzella.
- **Park and field railways** in Leipzig (Auensee), Chemnitz (Küchwald), Plauen (Syratal), Glossen, Niederwürschnitz and Carlsfeld, and the railway museum at Chemnitz-Hilbersdorf.
- **Yards and works sidings** were not searched for by name.

### Left for the next parts

- **With Sachsen-Anhalt:** Delitzsch [junction] - Halle by Kyhna, Bitterfeld, Gröbers - Halle and the fast line to Erfurt, which leaves at Gröbers, Großkorbetha and Zeitz.
- **With Thüringen:** Gößnitz - Gera, the north curve at Lehndorf, Mehltheuer - Weida - Gera (RB13), Schönberg - Schleiz (closed in 2024) and Wünschendorf (Elster) [junction] - Gera. Zeitz - Altenburg by Meuselwitz has track in OSM all the way, but no trains in the timetable and no entry in EGTRE: look for special trains, or give it a note.
- **With Brandenburg:** Falkenberg (Elster), where the line from Eilenburg ends on the lower level, and on to Elsterwerda-Biehla (RE11, 8 trains each way on a weekday).
- **With Bayern:** Hof.

### Open ends

| End                              | Point             | The line that ends there              |
| -------------------------------- | ----------------- | ------------------------------------- |
| Bitterfeld                       | 12.31686,51.62260 | from Delitzsch unt Bf                 |
| Delitzsch [junction]             | 12.33500,51.51611 | from Delitzsch unt Bf                 |
| Delitzsch [junction]             | 12.33500,51.51611 | from Eilenburg                        |
| Falkenberg (Elster)              | 13.24739,51.58323 | from Eilenburg                        |
| Großkorbetha                     | 12.02229,51.26721 | from Leipzig-Leutzsch [junction]      |
| Gröbers                          | 12.11674,51.43272 | from Leipzig Messe                    |
| Gröbers                          | 12.11665,51.43232 | from Leipzig-Wahren                   |
| Gößnitz                          | 12.42944,50.89330 | from Glauchau-Schönbörnchen           |
| Gößnitz                          | 12.42927,50.89334 | from Regis-Breitingen                 |
| Gößnitz                          | 12.42927,50.89334 | from Werdau [north junction]          |
| Hof Hbf                          | 11.92309,50.30780 | from Mehltheuer                       |
| Mehltheuer                       | 12.03642,50.54410 | from Hof Hbf                          |
| Mehltheuer                       | 12.03642,50.54410 | from Plauen (Vogtl) ob Bf             |
| Wünschendorf (Elster) [junction] | 12.07558,50.82746 | from Kürbitz                          |
| Zeitz                            | 12.13155,51.05656 | from Leipzig-Großzschocher [junction] |

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **December 2027:** whether special trains ran Eilenburg - Bad Düben - Pretzsch or Beucha - Trebsen.
