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

Decided on 27 December 2026, in place of the rule of the day before, which gave the S-Bahn routes of its own beside every other line: nobody should have to ride the same stretch twice.

- **It follows `BRIEF.md`** like every other S-Bahn: one route for all the tracks, unless the ways part. The note says "Also used by the S-Bahn", or between which stations it runs. The third rail and the separate tracks make no difference.
- **Where the ways part**, the S-Bahn has a route of its own, with the tag "S-Bahn", which the note doesn't repeat. A few other trains on it, such as diverted ones, are named in the note (Berlin Gesundbrunnen - Schönhauser Allee). A route shared with regular other trains has no tag.
- **Ways part** where they are clearly away from each other for about a kilometre or more. From Griebnitzsee to Berlin-Wannsee up to 80 m was enough, and between Grunewald and Berlin-Charlottenburg up to 150 m, where the other trains also pass by the station Westkreuz. So was Priesterweg, up to 170 m with a park between them. Fredersdorf (155 m) is one way, as the tracks are over 100 m apart for less than a kilometre (decided on 27 December 2026).
- **Splits:** as in `BRIEF.md`, at the station nearest to where the S-Bahn leaves the other line, also where only the S-Bahn stops there.
- **Which tracks:** a shared route may lie on the S-Bahn's or on the other ones, whichever joins the routes at its ends better. Where one follows on the other, their ends lie straight across from each other. The tracks without the route have a note where they are over 30 m away.

## Sachsen, east

75 routes, entered and approved on 26 December 2026. EGTRE, the timetable, the atlas (map 50), museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **Leipzig - Dresden:** Zeithain [junction], where the line to Elsterwerda leaves, Weißig [junction] and Böhla [junction], between which the fast line cuts across to the line from Berlin, and Radebeul [junction], where the trains from Berlin reach the line through Coswig.
- **Großenhain [junction]** is where the link to Großenhain Cottbuser Bahnhof leaves the line from Berlin.
- **Arnsdorf** has three: west, north and the station itself, as the trains to Kamenz can pass it by the curve.
- **Horka** has the station on the line Cottbus - Görlitz, above the line Hoyerswerda - Węgliniec, which has no platforms there. Horka [north junction] is where the track to Rothenburg leaves, [south junction] where the curve from Hoyerswerda comes in, and Horka [west junction] where that curve begins.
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
- **With Brandenburg:** made on 26 December 2026. Falkenberg - Zeithain [junction] is Special with the tag "Diversions", and Knappenrode - Spremberg is freight only.

### Open ends

| End              | Point             | The line that ends there |
| ---------------- | ----------------- | ------------------------ |
| Freiberg (Sachs) | 13.34457,50.90865 | from Freital-Hainsberg   |
| Riesa            | 13.28734,51.30953 | from Zeithain [junction] |
| Nossen           | 13.29320,51.06097 | from Meißen Triebischtal |
| Nossen           | 13.29321,51.06093 | from Kloster Altzella    |

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **December 2030:** a new line of 13 km between Weißwasser and Rietschen, round the open-cast mine, replaces 10 km of the old one.
- **December 2027:** whether trains ran to Niedercunnersdorf, or between the platforms of the museum track at Löbau.

## Sachsen, west

98 routes, entered and approved on 26 December 2026. EGTRE, the timetable, museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **Leipzig:** Hbf (one station for both levels, decided on 28 December 2026: of the S-Bahn's ways only the tunnel to Leipzig MDR is a route), Gohlis, Nord, Essener Straße, Messe, Wahren, Plagwitz, MDR and Engelsdorf. Leipzig-Paunsdorf [junction] is where the line round the east of the city meets the ones to Engelsdorf.
- **Leipzig-Leutzsch [junction]** is 0.8 km east of the station, where the lines to Markranstädt and Plagwitz are 80 m apart already.
- **Leipzig-Großzschocher [junction]** is where the link to Markkleeberg-Gaschwitz leaves the line to Zeitz.
- **Leipzig Hbf - Geithain** has its own track beside the line to Borsdorf (Sachsen) for 4.6 km, so it is one route. The same goes for Falkenstein - Zwickau Hbf beside the line from Werdau, for 3.4 km.
- **Herlasgrün [junction]** is 0.5 km west of the station, where the line to Falkenstein has a platform of its own on the curve, about 70 m from the main line.
- **Delitzsch [junction]** is where the curve to Delitzsch unt Bf leaves the line from Halle, 0.9 km west of Delitzsch ob Bf. The S9 runs over the curve twice a day.
- **Werdau** has a triangle south of the station, whose corners are Werdau [north], [east] and [south junction].
- **Chemnitz:** the tram-trains are routes as far as the tram tracks, to Chemnitz-Altchemnitz [junction] from Stollberg and to Chemnitz Süd [junction] from Aue. Niederwiesa - Hainichen has the tag as well, as only the City-Bahn runs there. The City-Bahn's 0.35 km between Chemnitz Süd [junction] and the tram network are left out.
- **Wünschendorf (Elster) [junction]** is where the line from Greiz joins the one from Weida to Gera.
- **Regis-Breitingen** splits the line Neukieritzsch - Gößnitz, as the Kohlebahn from Meuselwitz ends beside the station.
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

- **With Sachsen-Anhalt:** made on 27 December 2026, see below. The ends that only its lines met were taken out of the table.
- **With Thüringen:** made on 27 December 2026. Schönberg - Schleiz, closed in 2024, and Zeitz - Altenburg by Meuselwitz have notes alone.
- **With Bayern:** Hof.

### Open ends

| End                              | Point             | The line that ends there              |
| -------------------------------- | ----------------- | ------------------------------------- |
| Gößnitz                          | 12.42944,50.89330 | from Glauchau-Schönbörnchen           |
| Gößnitz                          | 12.42927,50.89334 | from Lehndorf (Kr Altenburg)          |
| Gößnitz                          | 12.42927,50.89334 | from Werdau [north junction]          |
| Hof Hbf                          | 11.92309,50.30780 | from Mehltheuer                       |
| Mehltheuer                       | 12.03642,50.54410 | from Hof Hbf                          |
| Mehltheuer                       | 12.03642,50.54410 | from Plauen (Vogtl) ob Bf             |
| Wünschendorf (Elster) [junction] | 12.07558,50.82746 | from Kürbitz                          |
| Zeitz                            | 12.13155,51.05656 | from Leipzig-Großzschocher [junction] |

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **December 2027:** whether special trains ran Eilenburg - Bad Düben - Pretzsch or Beucha - Trebsen.

## Brandenburg

108 routes, entered and approved on 26 December 2026. EGTRE, the timetable, the atlas (maps 44, 45, 49, 50 and 51), museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **The ring round Berlin** is split where a line used by trains joins or leaves it: Priort, Elstal, Falkenhagen and Hennigsdorf [junction] in the north-west, Golm and Potsdam Pirschheide in the west, and Genshagener Heide [west] and [east], Glasower Damm [west], [east] and [north], and Eichwalde [west] and [north junction] in the south.
- **Selchow** is no split: the line to the airport and the old one by Schönefeld run side by side for 2.5 km from Glasower Damm [east junction], each on its own tracks, so both start there (decided on 26 December 2026).
- **Potsdam Pirschheide** has two levels, so all four routes end where the tracks cross.
- **Potsdam Park Sanssouci, Potsdam Charlottenhof** and the junction between them are a triangle. Most trains from Jüterbog have ended at Park Sanssouci since 13 December 2026, and a few still run to Potsdam Hbf.
- **Potsdam Park Sanssouci [junction]** is 1.5 km west of the station, where the lines to Golm and Werder part.
- **Beelitz Stadt [junction]** is 4 km north of the station, and **Seddin [junction]** 2 km north-east of Seddin, on the far side of its yard.
- **Wustermark** is the split for the lines to Spandau and Priort, though their trains share one track for 1.4 km east of the station. There is no [junction] (decided on 26 December 2026).
- **Flughafen BER** is a split, though only one line runs through (decided on 26 December 2026). **Senftenberg** is none: only the number of trains changes there.
- **Hämerten [east junction]** is where the fast line past Stendal leaves. That line was made with Sachsen-Anhalt, see there.
- **Falkenberg (Elster)** has two levels, and two ways to each line in the east. Towards Elsterwerda both are routes, as different lines use them. Towards Doberlug-Kirchhain the route takes the upper level: the curve from the lower one is only another way for a few trains that start or end there, so it is in the note alone (decided on 26 December 2026).
- **Doberlug-Kirchhain** has a triangle north and east of the station.
- **Brieske [junction]** is where the Seenlandbahn leaves for Hosena.
- **Strausberg** is a split, as the S-Bahn to Strausberg Nord leaves there.
- **Rathenow - Brandenburg Hbf** ends on its own platform track in Rathenow, 40 to 50 m from the main line.

### Types decided

- **Inactive:** six short lines and curves whose trains ended between September 2025 and June 2026, most of them diversions. Those are Neuruppin - Herzberg (Mark), Schmachtenhagen - Wensickendorf, the curves at Elstal, Doberlug-Kirchhain and Glasower Damm, and the loop at Großbeeren.
- **Closed for rebuilding, with buses:** Stendal - Wustermark, Lübbenau - Cottbus and Angermünde - Tantow. The last has its track broken in OSM, so it is under repair, and part of its line is made up, like Tantow - Szczecin Gumieńce (decided on 26 December 2026).
- **Biederitz - Brandenburg Hbf** has multiple trains an hour only while the trains between Hannover and Berlin run that way.
- **Heritage & tourist:** Müncheberg - Buckow, Luckau - Lübben, Damme - Gramzow and the Pollo (Mesendorf - Lindenberg).
- **Falkenberg - Zeithain [junction]** is Special, with the tag "Diversions".

### No routes for

- **Diversions without dates**, which only EGTRE names: the ring at Hennigsdorf, Golm - Werder, Michendorf - Saarmund, the curves at Wilhelmshorst, Brieselang, Ferch-Lienewitz, Werbig and Doberlug-Kirchhain, and the direct curve Großbeeren - Saarmund.
- **Closed lines:** Joachimsthal - Templin (December 2022), Neustadt (Dosse) - Neuruppin, Werneuchen - Wriezen, Lübben - Beeskow, Luckau - Uckro, Rheinsberg - Stechlinsee, Pritzwalk - Putlitz and Finsterwalde - Crinitz.
- **Finsterwalde - Lichterfeld (F60):** the atlas shows tourist trains, but none was found for 2026 or 2027.
- **Draisines:** Zossen - Jänickendorf, for hire from April to October.
- **Park railways** in Cottbus, Mildenberg, Rüdersdorf, Lauchhammer, Klein Kölzig, Germendorf and Elstal.
- **Yards, works sidings and the mine railways of the Lausitz** were not searched for by name.

### Left for the next parts

- **With Berlin:** made on 26 December 2026, see below. The ends of the table towards Berlin were taken out.
- **With Mecklenburg-Vorpommern:** made on 26 December 2026, see below. Its four ends were taken out of the table.
- **With Sachsen-Anhalt:** made on 27 December 2026, see below. The six ends of this part were all towards it.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **December 2027:** whether trains ran to the F60 at Lichterfeld, or from Rheinsberg to Stechlinsee.

## Berlin

104 routes, all approved. Entered on 26 December 2026 as 113, and reworked on 27 December, when the S-Bahn lost its routes beside other lines. EGTRE, the timetable, the atlas (map 51), museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **Berlin Hbf** is one end for both levels, at the point where their tracks cross.
- **Berlin Ostkreuz - Berlin-Lichtenberg** is two routes, as the trains from the low level, the S-Bahn among them, and those from the high level take ways of their own.
- **Grünauer Kreuz** has Grünau [north], [south] and [west junction], and Adlershof [junction] on the line to Berlin-Schöneweide. The lines from there and from Wuhlheide meet at a switch some 200 m past Grünau, and are split at the station instead (decided on 27 December 2026). The S-Bahn to the airport starts at Adlershof [junction] too, some 500 m before its tracks leave.
- **Karow** has a triangle: Karow [west] and [east junction] on the ring, and Blankenburg [junction] on the line to Berlin Gesundbrunnen.
- **Biesdorfer Kreuz and Wuhlheide:** Friedrichsfelde Ost, Springpfuhl, Wuhlheide [west junction] and Wuhlheide [east junction]. The long curves without trains have notes alone.
- **Griebnitzsee [junction]** is where the lines from Potsdam and Seddin meet. The S-Bahn has a route of its own from Griebnitzsee station to Berlin-Wannsee, up to some 80 m from the other trains (decided on 27 December 2026).
- **Westkreuz** has two levels, so the S-Bahn's routes end where its tracks cross. The other trains don't pass the station: their lines from Grunewald and Heerstraße both run through to Berlin-Charlottenburg, each on tracks of its own. They are side by side for the last 1.7 km, which is too short for a split. The FLX30 takes the tracks south-east of the yard, up to 350 m from the S-Bahn, on a route of its own, Grunewald - Messe Nord/ZOB. There its track comes beside the ring, which is split for it, and one route goes on to Berlin Jungfernheide (decided on 27 December 2026).
- **Long-distance line 10 between Grunewald and Berlin Hbf:** the shapes in the timetable data lead by the FLX30's way, which is wrong from 13 December 2026, as the trains go on to Berlin Ostbahnhof and so use the Stadtbahn.
- **Heerstraße** is where the direct line from Berlin-Spandau and the S-Bahn by Olympiastadion meet. They run side by side for 1.7 km at Berlin-Spandau as well, without a split, as at any main station.
- **Westhafen and Wedding** are the corners of the triangle with Berlin Hbf.
- **Outer ring in the north:** Bergfelde, where the S-Bahn from Hohen Neuendorf joins. **In the south:** Waßmannsdorf [junction] and Schönefeld (bei Berlin), between which the S-Bahn runs beside the old line (the station Waßmannsdorf is on the S-Bahn's curve, before the two meet), and Flughafen BER [west junction], from which it runs beside the other trains for 2.9 km.
- **Lichterfelde Süd** is where the S-Bahn to Teltow Stadt leaves. From there the route follows the high-speed line, with a note on the S-Bahn beside it.
- **Priesterweg:** only the S-Bahn runs by it. It leaves the other trains at **Südende** on the line from Lichterfelde Süd and at **Attilastraße** on the one from Blankenfelde, and has three routes of its own that meet at Priesterweg. The other trains pass up to 170 m further east, on two routes that both run through to Berlin Südkreuz (decided on 27 December 2026).
- **Warschauer Straße - Treptower Park** and **Halensee - Berlin-Charlottenburg** are routes, as sides of a triangle, though they pass close to Berlin Ostkreuz and Westkreuz.
- **Berlin Südkreuz - Anhalter Bahnhof** is a route beside Berlin Südkreuz - Berlin Hbf, as the two tunnels part after some 2 km.
- **Frankfurter Allee** is where the ring parts to Berlin Ostkreuz and Berlin-Lichtenberg.
- **Wustermark - Berlin-Spandau** follows the high-speed line, though it is closed until December 2027 and the regional trains use the tracks beside it, which have a note (decided on 27 December 2026). They part by up to 140 m at Elstal and 320 m east of Berlin-Staaken. Rathenow - Wustermark ends on the same point of it. It stays split at Elstal for the closed curve there.
- **Hennigsdorf:** the S-Bahn ends 175 m from the other line, as its track isn't drawn further. Elsewhere the ends of the S-Bahn's routes and the others' lie at most some 70 m apart.

### Types decided

- **Wuhlheide [west junction] - Wuhlheide [east junction]** lies on the S-Bahn's tracks, and so does the start of Wuhlheide [east junction] - Fürstenwalde (Spree), so that the two meet. The diversion line ends straight across from them, at its switch. The other trains run through the works at Köpenick on a track with no switch drawn in OSM, which was an OSM error while they had a route of their own.
- **Special, "Diversions":** the old line by Schönefeld on both sides of the stretch that the S-Bahn uses, Grünau [west junction] to Adlershof [junction] and Grünau [north junction], and Friedrichsfelde Ost - Wuhlheide [east junction]. All have diverted trains with dates in the timetable to March 2027. The old line by Schönefeld stays Special while it has them (decided on 27 December 2026).
- **Night trains only:** Frankfurter Allee - Berlin-Lichtenberg, for the night train from Zürich. DB's journey planner has it ending at Berlin-Lichtenberg and shows it on this line (confirmed by the admin on 27 December 2026).

### No routes for

- **Park railways** in the Wuhlheide and the Britzer Garten, which have a note alone (Wuhlheide decided on 27 December 2026).
- **Lines without passenger trains:** Neukölln - Mittenwalde, the Bötzowbahn, the industrial line at Tegel, and the line round the south of the ring by Tempelhof.
- **Fangschleuse - Fangschleuse Tesla Süd:** the shuttle ended on 24 July 2026, which would make it inactive, but its track is gone. So the line to Fürstenwalde isn't split there (decided on 27 December 2026).
- **Heidekrautbahn by Berlin-Wilhelmsruh:** one excursion on 20 September 2026, none known in 2024 or 2025, and no more expected until the line is rebuilt. So Basdorf - Karow isn't split at Schönwalde (decided on 27 December 2026).
- **Goerzbahn (Lichterfelde West - Schönow):** the atlas shows heritage trains, but nothing has run since July 2018.
- **Deutsches Technikmuseum:** no train runs in its grounds.
- **Siemensbahn and the Stammbahn by Zehlendorf** are out of use.
- **Museum trains of the Dampflokfreunde and the Historische S-Bahn** run on ordinary lines.

### Left for the next parts

- **With Sachsen-Anhalt:** nothing after all. East of Hämerten [east junction] the fast line to Hannover runs beside the other one, and there is one route for both.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **April 2027:** whether a report confirms the way of the night train Hamburg - Praha (from 19 March 2027). It goes by Berlin Ostbahnhof, Grünau and Flughafen BER on some days. On those when it calls at Südkreuz it probably takes the curve Glasower Damm [north junction] - Glasower Damm [east junction]. DB Navigator's map for 24 March 2027 is wrong, as it runs to Blankenfelde and back, and then by Schönefeld and Grünau. Until then neither the old line by Schönefeld nor the curve Genshagener Heide [west junction] - Großbeeren counts as used by it (decided on 26 December 2026).
- **19 March to 3 May 2027:** the northern ring of the S-Bahn is closed at Westhafen and Wedding, and in **summer 2027** the S-Bahn has no trains at Berlin Hbf on the Stadtbahn for up to three months. Look which curves the diverted trains use.
- **15 October to 11 December 2027:** no trains but the S-Bahn's between Berlin-Charlottenburg and Falkensee.
- **December 2027:** whether the Goerzbahn or the Heidekrautbahn by Wilhelmsruh has trains again, or a date for them.

## Mecklenburg-Vorpommern

73 routes, entered on 26 and 27 December 2026, all approved. EGTRE, the timetable, the atlas (maps 43 and 44), museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **Güstrow** is no end: Güstrow [junction], west of the station, is where the lines from Bützow and Schwaan come together, and one route runs from there to Priemerburg. The Bützow line ends beside the other two there, on its own track.
- **Schwaan [junction]** is where the lines from Bützow and Güstrow to Rostock come together, south of Schwaan.
- **Lalendorf [junction]** is where the line from Plaaz joins the one to Waren (Müritz).
- **Rostock [junction]** is where the lines to Plaaz and Tessin part.
- **Stralsund [junction]** is where the lines to Greifswald and Neubrandenburg and the curve to Rügen part.
- **Borchtitz [junction]** is where the line to Sassnitz Fährhafen leaves.
- **Schwerin-Wüstmark [junction]** is where the line to Parchim leaves, and **Greifswald [junction]** the line to Lubmin.
- **Karow (Meckl)** is the end of three lines with trains in summer alone.
- **Plau am See** splits the line Meyenburg - Karow (Meckl), though both halves have the tag "Summer weekends": the trains from each side terminate there, and they are two services with patterns of their own (decided on 27 December 2026).
- **Findlingsgarten** splits the museum railway Schwichtenberg - Uhlenhorst. Trains go in there on the way to Uhlenhorst, and come back over the direct curve. As one route, the app's search always reversed in the triangle. The two routes stay (decided on 27 December 2026).

### Types decided

- **Regular, with a tag for the season:** the Südbahn (Parchim - Karow (Meckl) - Inselstadt Malchow, Meyenburg - Plau am See - Karow (Meckl)) and Greifswald [junction] - Lubmin Personenbahnhof.
- **Regular narrow-gauge lines:** the Molli (Kühlungsborn West - Bad Doberan) and the Rasender Roland (Putbus - Göhren (Rügen)), which run all year between resorts.
- **Heritage & tourist:** Reppenhagen - Klütz and Schwichtenberg - Findlingsgarten - Uhlenhorst.
- **Special, "Excursions":** the curve Stralsund [junction] - Stralsund Rügendamm, for the trips from Berlin to Rügen that don't call at Stralsund Hbf.
- **Special, "Regularly in summer":** Borchtitz [junction] - Sassnitz Fährhafen, as its trains take only passengers with a ferry ticket (decided on 27 December 2026).

### No routes for

- **Closed or freight lines:** Priemerburg - Krakow am See - Karow, Hagenow Stadt - Zarrentin (trains are to return in 2028 at the earliest), Blankenberg - Dabel, Neubrandenburg - Friedland, Bentwisch - Poppendorf, Kargow - Möllenhagen and Schwerin-Görries - Sacktannen.
- **Greifswald - Ladebow:** special trains to the Fischerfest in July 2024. German Wikipedia says that they run every July, but none was found for 2025 or 2026.
- **Rostock Seehafen Nord:** the S-Bahn ended in December 2012. The curve past Rostock Hbf has only diverted trains without dates.
- **Hafenbahn Neustrelitz:** its railcars make excursions elsewhere, and no trains on its own track were found.
- **Draisines:** Karow - Borkow and Waren - Schwinkendorf. The one Dargun - Salem in the atlas has no track in our data.
- **Reppenhagen - Hof Gutow:** track of the museum railway without trains.
- **Darßbahn (Barth - Prerow)** is planned, for 2030.
- **Park railways** in Bad Sülze, Gingst, Rövershagen, Koserow, Alt Schwerin, Pütnitz and Wismar.
- **Yards, ports and works sidings** were not searched for by name.

### Open ends

| End        | Point             | The line that ends there |
| ---------- | ----------------- | ------------------------ |
| Büchen     | 10.62352,53.47517 | from Hagenow Land        |
| Lübeck Hbf | 10.67000,53.86746 | from Bad Kleinen         |

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **April 2027:** when Neubrandenburg - Friedland reopens, and whether excursions run on it.
- **July 2027:** whether trains run to Ladebow for the Fischerfest.

## Sachsen-Anhalt

83 routes, entered on 27 December 2026, all approved. EGTRE, the timetable, the atlas (maps 48 and 49), museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **Halle:** Halle (Saale) Hbf and Halle-Ammendorf. Angersdorf [junction], 0.8 km east of the station, is where the S-Bahn to Halle-Nietleben leaves. The S-Bahn's own track by Halle-Südstadt has a note alone, as it runs beside the line to Lutherstadt Eisleben.
- **Halle-Planena [junction]** is where the fast lines from Halle and from Gröbers come together, 2.4 km south-west of Halle-Ammendorf. One route runs from there to Erfurt Hbf.
- **Magdeburg:** Magdeburg Hbf, Magdeburg-Neustadt, Magdeburg-Rothensee [junction], where the line to Haldensleben leaves, and Magdeburg SKET Industriepark, 1 km south of which the lines to Halberstadt and Schönebeck part.
- **The fast line past Stendal** leaves at Möringen (Altmark) and comes back at **Hämerten [east junction]**, 1.2 km east of the station. East and west of there it runs beside the other line, on one route that lies on the high-speed line's tracks. The long-distance trains that stop at Stendal change between the two over a curve, which has a route of its own from **Hämerten [west junction]** on the line by Stendal to **Hämerten [central junction]** on the fast one (decided on 27 December 2026).
- **Blankenheim [junction]**, 1.4 km east of the station, is where the lines to Lutherstadt Eisleben and Klostermansfeld part, and **Giersleben [junction]**, 1 km north-east of the station, those to Aschersleben and Sandersleben.
- **Bernburg** has two: Bernburg-Waldau and Baalberge.
- **Wegeleben** is the split for the lines to Aschersleben and Quedlinburg.
- **Meinsdorf** is where the line to Lutherstadt Wittenberg starts. Roßlau (Elbe) - Seddin [junction], approved with Brandenburg, was split there (decided on 27 December 2026).
- **Saaleck [junction]** is where the lines to Großheringen and Camburg (Saale) part, 1.5 km from Großheringen.
- **Wernigerode Hbf and Quedlinburg** are ends because the narrow-gauge lines start there.
- **Wangen (Unstrut)** is where the regular trains terminate, and only excursions go on.

### Types decided

- **Harzer Schmalspurbahnen:** Regular with the tag "Daily", as decided for the steam railways that run all year. That takes in the Brocken, though only its summit is served beyond Schierke, with no split there (decided on 27 December 2026).
- **Alexisbad - Harzgerode** is inactive: closed since 25 April 2025 because of its track, with buses and no date for the return.
- **Heritage & tourist:** Wippra - Klostermansfeld (the Wipperliese, as its trains are tourist traffic and not part of the regional system; decided on 27 December 2026), Dessau Hbf - Wörlitz, Benndorf - Hettstedt Kupferkammerhütte and the Kleinbahn at Magdeburgerforth. All but the last run mainly in summer.
- **Special, "Excursions":** Roßleben - Wangen (Unstrut), with some 30 days in 2026, and Rübeland (Harz) - Blankenburg (Harz), whose trains reverse at Michaelstein.
- **Closed for rebuilding, with buses:** the line Oebisfelde - Stendal east of Mieste and the fast line past Stendal until 11 December 2027, and Blankenheim [junction] - Angersdorf [junction] until 29 January 2027.
- **Weddel (Braunschweig) - Magdeburg Hbf** has multiple trains an hour only while the trains between Hannover and Berlin run that way.

### No routes for

- **Lines whose passenger trains ended:** Staßfurt - Egeln - Blumenberg, Biederitz - Loburg - Altengrabow, Köthen - Aken, Merseburg - Buna - Angersdorf and - Bad Lauchstädt (special trains in December 2023), Stendal - Niedergörne, Naumburg (Saale) Ost - Teuchern, Berga-Kelbra - Stolberg (Harz), Rübeland - Königshütte, Großkorbetha - Deuben and Oranienbaum - Ferropolis. No special trains were found on them for 2025 or 2026.
- **Haldensleben - Weferlingen:** special trains to the Christmas market at Altenhausen on 29 and 30 November 2025 only.
- **Pratau - Bad Schmiedeberg - Eilenburg:** special trains from 2016 to 2019, and none since, because of the track.
- **Halle Heidebahnhof - Halle-Dölau:** the atlas shows a museum railway, but a society offered only rides on a works trolley, last in 2017.
- **Diversions without dates**, which only EGTRE names: the curves past Magdeburg Hbf, Halle Hbf, Köthen and Roßlau.
- **The turning loop at Stiege**, about 0.5 km: trains run round it every day until 4 April 2027.
- **Park and field railways** in Halle (Peißnitz), Bernburg, Vatterode, Hundisburg, Schlanstedt and Thale.
- **Yards, ports, works sidings and mine railways** were not searched for by name.

### Left for the next parts

- **With Thüringen:** made on 27 December 2026. Roßleben - Artern has a note alone.
- **With Niedersachsen:** the lines beyond the four ends in the table.

### Open ends

| End                   | Point             | The line that ends there                   |
| --------------------- | ----------------- | ------------------------------------------ |
| Fallersleben          | 10.71744,52.42348 | from Oebisfelde, on the fast line's tracks |
| Uelzen                | 10.55352,52.96944 | from Stendal Hbf                           |
| Vienenburg            | 10.56243,51.95519 | from Wernigerode Hbf                       |
| Weddel (Braunschweig) | 10.62354,52.26911 | from Magdeburg Hbf                         |

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **April 2027:** how the Selketalbahn runs once Quedlinburg - Güntersberge is closed (until October 2029), and the works planned between Wernigerode and Brocken.
- **December 2027:** whether special trains ran to Loburg, Aken, Bad Lauchstädt or Altenhausen, or on the line by Bad Schmiedeberg.

## Thüringen

80 routes, entered on 27 December 2026, all approved. EGTRE, the timetable, the atlas (maps 48, 49, 54 and 55), museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **Großheringen:** a triangle of Großheringen, Großheringen [junction], 1.5 km south, and Saaleck [junction].
- **Gotha:** a triangle of Gotha, Gotha [north junction] and Gotha [east junction]. The curve past the station has had regular trains since 14 December 2025.
- **Eichenberg:** a triangle of the station, Eichenberg [east junction] towards Leinefelde and Eichenberg [north junction] towards Friedland (Han).
- **Gera:** Gera-Zwötzen [junction] is where the lines to Gößnitz and Weida part, and Wünschendorf (Elster) [junction] is north of its station.
- **Lehndorf (Kr Altenburg) [junction]** is where the line from Gera divides for Gößnitz and Altenburg. Regis-Breitingen - Gößnitz, approved with Sachsen, was split at Lehndorf (Kr Altenburg), where the curve towards Altenburg joins it (decided on 27 December 2026).
- **Dörfles-Esbach [junction]** is where the link to Coburg leaves the fast line Erfurt - Bamberg.
- **Meiningen:** the split is at Untermaßfeld, with Ritschenhausen and Grimmenthal as the other two corners.
- **Themar and Gotha** are ends of excursion lines.
- **Where trains reverse:** Rennsteig, Rauenstein (Thür), Lauscha (Thür), Ernstthal am Rennsteig, Wurzbach (Thür) and Weimar Berkaer Bahnhof. In the last, OSM's path turned back between Weimar and Kranichfeld.
- **Erfurt Hbf:** the lines to Kühnhausen and Sömmerda, to Weimar and Halle, and to Neudietendorf and Bamberg run side by side for 4 to 5 km, each on its own tracks.
- **Sömmerda:** the lines cross, and the routes end where their tracks do.

### Types decided

- **Rennsteig - Ilmenau** is Regular, "Weekends".
- **Cursdorf - Lichtenhain an der Bergbahn** is Regular. The funicular below it gets nothing.
- **Nordhausen Nord - Ilfeld Neanderklinik** is Regular, "Daily" and "Tram-train". The line stays split at Ilfeld Neanderklinik, where the tram-trains terminate, as the service beyond is too different (decided on 27 December 2026).
- **Special, "Excursions":** Themar - Rennsteig (December 2025 and May 2026; decided on 27 December 2026) and Petriroda - Gotha (every November).

### No routes for

- **Closed lines and lines without trains:** Großheringen - Buttstädt, Straußfurt - Sömmerda, Roßleben - Artern (works, no date), Probstzella - Ernstthal am Rennsteig, Triptis - Unterlemnitz, Schönberg - Schleiz, Zeitz - Altenburg by Meuselwitz, Suhl - Schleusingen, Werdau - Wünschendorf (Elster) - Weida, and the Kanonenbahn by Lengenfeld unterm Stein, which has draisines.
- **Petriroda - Ohrdruf:** excursion trains on 9 and 10 May 2026 only.
- **The Wismut's railway** at Ronneburg: freight. A trip for its staff ran on 12 September 2026, one for a tour group was offered for 30 August 2025, and one is announced for 6 March 2027, before part of the line closes.
- **Freight only:** Bad Salzungen - Vacha, Gerstungen - Heringen (Werra), Bernterode - Deuna, Hohenebra - Ebeleben and Unterlemnitz - Ebersdorf-Friesau.
- **The line past Zeitz station**, which EGTRE has for the diversions of February and March 2026: in the map it is only yard track beside the main line.
- **The Thüringerwaldbahn** (Gotha - Bad Tabarz) is a tram.
- **Park and field railways** at Crispendorf, Gera, Lichtenhain, Ilmenau, Kamsdorf and Blankenberg.
- **Yards and works sidings** were not searched for by name.

### Left for the next parts

- **With Bayern:** the rest of the fast line to Bamberg, the lines at Coburg, Mellrichstadt - Schweinfurt, and Hochstadt-Marktzeuln - Lichtenfels.
- **With Hessen:** made on 27 December 2026, see below, with Eichenberg - Göttingen. Its ends were taken out of the table.
- **With Niedersachsen:** Herzberg (Harz).

### Open ends

| End                       | Point             | The line that ends there  |
| ------------------------- | ----------------- | ------------------------- |
| Dörfles-Esbach            | 10.99762,50.28263 | from Sonneberg (Thür) Hbf |
| Dörfles-Esbach [junction] | 11.01055,50.29333 | from Erfurt Hbf           |
| Herzberg (Harz)           | 10.32991,51.64381 | from Nordhausen           |
| Hochstadt-Marktzeuln      | 11.17216,50.15316 | from Hockeroda            |
| Mellrichstadt Bf          | 10.30672,50.42445 | from Ritschenhausen       |

### To look at again

- **April 2027:** whether trains run between Crossen an der Elster and Zeitz again. The timetable has none from 8 March to its end, and no announcement was found.
- **April 2027:** what became of the Wismut's railway after the trip of 6 March.
- **December 2027:** whether excursion trains ran to Themar and Ohrdruf again, and whether Roßleben - Artern has a date.

## Bayern, north

141 routes, entered on 27 December 2026, all approved. EGTRE, the timetable, the atlas (maps 54, 55 and 56), museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **Neuenmarkt-Wirsberg:** a triangle of the station, Neuenmarkt-Wirsberg [east junction] towards Münchberg and [south junction] towards Bayreuth.
- **Coburg:** Niederfüllbach [junction] and Dörfles-Esbach [junction] are where the links to Coburg leave the fast line. At Niederfüllbach [junction] the switch lies on one track, and the fast line ends straight across.
- **Bamberg [junction]** is where the line to Schweinfurt divides for Bamberg and Hallstadt.
- **Gemünden (Main) and Burgsinn:** the lines from Aschaffenburg, Flieden, Würzburg and the fast line are tied together by links. Their ends are Nantenbach [junction], Rohrbach [junction], Gemünden (Main) [junction], Burgsinn [south junction] and Burgsinn [east junction]. The fast line has no platforms at Burgsinn and isn't split at the station.
- **Gemünden (Main) - Waigolshausen and - Würzburg Hbf** run side by side for 3 km, each on its own tracks, and part north of Wernfeld without a split.
- **Miltenberg [junction] and Bad Kissingen [junction]:** the two lines share over 1 km of track into the station. Trains reverse at Bad Kissingen.
- **Weiden (Oberpf) [junction] and Cham (Oberpf) [junction]** are south and east of their stations.
- **Hersbruck [junction] and Pommelsbrunn [junction]** are the ends of the link between the lines on both sides of the Pegnitz. It starts 3.8 km beyond Hersbruck (rechts Pegnitz), as it runs beside the line until there.
- **Nürnberg Hbf:** all lines run to the station, each on its own tracks. Fischbach (b Nürnberg) [junction] is where the high-speed line to Ingolstadt leaves.
- **Nürnberg Rangierbahnhof [junction]** is at the west end of the marshalling yard, where the ways to Fürth and to Nürnberg-Sandreuth part. The way by Großmarkt has to end on its own track, or OSM's path takes the shorter one by Nürnberg Rothenburger Straße.
- **Seligenstadt (b Würzburg)** splits Rottendorf - Waigolshausen, as the Mainschleifenbahn starts there, from its own station 300 m away (decided on 27 December 2026).
- **Split for excursion trains alone:** Nürnberg-Dutzendteich and Nürnberg Rothenburger Straße.
- **Regensburg-Prüfening [junction]** is 0.6 km east of the station, where the lines from Nürnberg and Ingolstadt come side by side, 3.1 km from Regensburg Hbf. Their platforms at Regensburg-Prüfening are 70 m apart (decided on 27 December 2026).

### Types decided

- **Heritage & tourist:** Ebermannstadt - Behringersmühle, Seligenstadt Mainschleifenbahn - Volkach-Astheim, Fladungen - Mellrichstadt Bf, Steinwiesen - Nordhalben and Nördlingen - Wassertrüdingen.
- **Wassertrüdingen - Gunzenhausen** is Regular, as its trains came back on 14 December 2024. The steam trains from Nördlingen are in its note.
- **Special, "Diversions":** Bamberg [junction] - Hallstadt (b Bamberg), and the links Langenprozelten - Gemünden (Main) [junction] and Burgsinn [east junction] - [south junction]. Burgsinn - Burgsinn [east junction] is inactive, as its diversion ended in December 2026.
- **Special, "Excursions":** the three ways round the south of Nürnberg (31 May 2025 and 22 August 2026).

### No routes for

- **The northern ring line at Nürnberg**, Fürth - Nürnberg Nordost: excursion trains in 2025 only. The museum railway's event of September 2026 was a tour of its depot.
- **The other curves of the ring line**, and the curve at Mainaschaff that avoids Aschaffenburg Hbf: EGTRE has them for diversions, without dates.
- **An ICE a day from Erlangen to Donauwörth** doesn't stop at Nürnberg Hbf from 6 February to 31 March 2027. Its time fits a way through the station, so it is no proof of a diversion.
- **Bodenwöhr Nord - Nittenau:** railcars ran for the Christmas markets in December 2023, 2024 and 2025. None are known for 2026, so it has a note alone (decided on 27 December 2026).
- **Eggmühl - Langquaid:** the Bockerl, a train on market Sundays, is suspended while the line is being renovated.
- **Nördlingen - Dombühl:** the last museum trains ran on 23 October 2016.
- **Freight only, or no trains:** Strullendorf - Schlüsselfeld, Amberg - Schnaittenbach, Pressath - Grafenwöhr, Maxhütte-Haidhof - Burglengenfeld, Neumarkt (Oberpf) - Greißelbach, Untersteinach - Stadtsteinach, Erlangen-Bruck - Frauenaurach and Lohr Bahnhof - Lohr Stadt.
- **Park and museum railways** at Schloss Thurn, the zoo of Nürnberg, Nürnberg-Reichelsdorf and Neuenmarkt.
- **Yards and works sidings** were not searched for by name.

### Left for the next parts

- **With Baden-Württemberg:** made on 27 December 2026, see below. Its ends were taken out of the table.
- **With Hessen, south:** made on 27 December 2026, see below. Flieden - Burgsinn was split at Elm [junction] for it.
- **With Hessen, north:** made on 27 December 2026, see below. No open ends are left.

### To look at again

- **March and April 2027:** the season's dates of the museum railways to Nordhalben and Fladungen, and whether more diversions by Gemünden and Burgsinn are planned.
- **May 2027:** whether the diversion by Bamberg [junction] - Hallstadt (b Bamberg) has ended.
- **November 2027:** whether excursion trains run round Nürnberg again, and whether any run to Nittenau in December.
- **Eggmühl - Langquaid:** whether the Bockerl runs again once the line is renovated.

## Bayern, south-east

118 routes, entered on 27 December 2026, all approved. EGTRE, the timetable, the atlas (maps 60 and 61), museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **München:** the S-Bahn and the other trains share one route wherever their tracks run side by side (Mering - München-Pasing, Geltendorf - München-Pasing, Berg am Laim - Grafing Bahnhof). Lines are split at München-Pasing, Laim, Donnersbergerbrücke, Heimeranplatz, München Ost and Berg am Laim, but not at Leuchtenbergring, 1 km from München Ost: the lines to Johanneskirchen and Berg am Laim each have their own tracks from München Ost (decided on 27 December 2026).
- **Westkreuz, Giesing, München-Solln and Deisenhofen** are where the southern branches part.
- **Neufahrn (b Freising):** a triangle, with its [north junction] towards Freising and its [east junction] towards the airport. The line isn't split at Freising, where only the S1 ends.
- **München Flughafen Besucherpark [junction]** is the switch where the two lines to the airport meet.
- **Tutzing [junction]** is where the line to Kochel leaves, 2 km from Tutzing. The line isn't split at Tutzing, where only the S6 ends.
- **Ingolstadt Seehof [junction]** is where the lines from Donauwörth and Augsburg join. Ingolstadt Seehof [junction] - Ingolstadt Hbf runs beside the line from Dachau for over 1 km.
- **Rosenheim:** a triangle, Rosenheim [south junction] and [east junction]. The side between them has the Railjets from Salzburg to Innsbruck, which don't stop in Germany.
- **Hufschlag, Hörpolding, Tüßling, Neumarkt-St Veit, Gotteszell and Zwiesel (Bay)** are where branches leave.
- **Passau [junction]** is west of Passau Hbf, where the lines from Plattling, Neumarkt-St Veit and Freyung join.
- **Grainau** splits the Zugspitzbahn: Regular to the last village, Heritage & tourist beyond.
- **Split for excursion trains alone:** Johanneskirchen and Landl [junction].
- **Bayerisch Eisenstein:** the route from Zwiesel (Bay) ends at the German station, some 120 m from the end of the Czech route at Železná Ruda-Alžbětín. There are no through trains, and passengers walk across the border (decided on 27 December 2026).
- **Bad Endorf (Oberbay) - Obing** starts at the end of its own track, which isn't joined to the main line at the platform. The main line is split straight across from there.
- **Passau Hbf - Passau-Lindau and - Wernstein** run side by side for 0.9 km, each on a track of its own.

### Types decided

- **Heritage & tourist:** Bad Endorf (Oberbay) - Obing, Prien am Chiemsee - Prien-Stock (to a lake pier), Zugspitzplatt - Grainau, Wendelstein - Brannenburg (Wendelsteinbahn) and Passau Hbf - Passau-Lindau.
- **Passau [junction] - Freyung** is Regular, "Summer weekends": it leads to a town (decided on 27 December 2026).
- **Special, "Excursions":** Moosach - Johanneskirchen (steam trains round München, early December) and Landl [junction] - Rohrdorf (the Wies'n-Express; decided on 27 December 2026).

### No routes for

- **The rest of the northern ring line at München**, with its curves, the link from Daglfing to Trudering and the freight tracks at Laim: diversions without dates. The steam trains of December also use the tracks at Laim, close beside the route.
- **Eggmühl - Langquaid:** see "Bayern, north".
- **Landshut - Neuhausen:** the last museum trains ran in 2017.
- **Special trains now and then, none known in 2025 or 2026:** Landsberg (Lech) - Schongau (railcar trips are announced for 19 September 2027), Rohrbach (Ilm) - Wolnzach, Langenbach (Oberbay) - Haag (Amper) and Vilshofen (Niederbay) - Neustift-Blindham.
- **Freight only, or no trains:** Saal (Donau) - Kelheim, Deggendorf Hbf - Hengersberg, Wolfratshausen - Geretsried, Garching (Alz) - Hart, Waldkraiburg - Aschau am Inn, Germering-Harthaus - Krailling, Unterschleißheim - Garching-Hochbrück and Passau-Lindau - Hauzenberg.
- **München Flughafen Terminal - Schwaigerloh:** built, not open yet.
- **Narrow-gauge museum railways** at Kiefersfelden (suspended), Ainring, Rottau and Fürstenfeldbruck: short, or no published running days.

### To look at again

- **March 2027:** whether trains run again on Neufahrn (Niederbay) - Radldorf (Niederbay) and Straubing - Bogen, with buses until 28 February.
- **May 2027:** the season's dates to Obing, Freyung and Prien-Stock.
- **July 2027:** whether trains run again on Rosenheim - Freilassing and its branches to Aschau (Chiemgau) and Waging am See, closed from 8 February to 9 July.
- **September 2027:** whether the Wies'n-Express runs to Rohrdorf, and the railcars on Landsberg (Lech) - Schongau on 19 September.
- **December 2027:** whether the steam trains round München run again, and whether special trains came back to the four lines above.

## Bayern, south-west

35 routes, entered on 27 December 2026, all approved. EGTRE, the timetable, the atlas (maps 59 and 60), museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **Neuoffingen [junction]** is the switch where the line to Donauwörth leaves the one from Ulm to Augsburg, 1.9 km from Offingen.
- **Not split where each line has its own track to the station:** Augsburg-Oberhausen (the lines from Donauwörth and Ulm, 3.6 km side by side), Donauwörth (Ingolstadt and Augsburg, 3.1 km), Memmingen (Senden and Mindelheim), Kempten (Allgäu) Hbf (Memmingen and Biessenhofen) and Biessenhofen (Füssen).
- **Neuoffingen [junction] - Augsburg Hbf** takes the tracks on the west side at Augsburg. Some trains take the flyover instead.
- **Not split at Kaufbeuren, Krumbach (Schwaben), Marktoberdorf or Dinkelscherben**, where some trains end but nothing branches off.
- **Lindau:** a triangle of Lindau-Insel, Lindau-Aeschach and Lindau-Reutin, split at the stations. At Lindau-Insel the route to Lindau-Reutin ends on the easternmost track.
- **Augsburg West** is the Augsburger Localbahn's goods station, where its excursion trains reverse. Two routes named Augsburg Hbf - Augsburg West end there: the ring round the city, 14 km, and the short link, 2.5 km. They run on tracks of their own beside the main lines, so nothing else is split for them.

### Types decided

- **Special, "Excursions":** the two routes Augsburg Hbf - Augsburg West, for the railcar trips of October 2025 and November 2026 (decided on 27 December 2026).
- **Kempten (Allgäu) Hbf - Pfronten-Steinach** is Regular, "Daily", with buses until about 4 April 2027. The timetable data has no trains there, so its frequency comes from a hiking map of the Alpenverein.
- **Friedrichshafen Stadt - Lindau-Aeschach** says in its note that buses run from 14 May to 9 July 2027.

### No routes for

- **Gessertshausen - Markt Wald - Türkheim (Bayern)**, the Staudenbahn: special trains to Fischach on one day in 2026, none known in 2024 or 2025. Regular trains are planned to Langenneufnach from December 2028.
- **Nördlingen - Dombühl:** see "Bayern, north".
- **Bahnpark Augsburg:** shuttle trains from Augsburg Hbf on some event days, a short ride into a museum yard.
- **The rest of the Augsburger Localbahn, and works sidings:** freight only.
- **The Bayerisches Eisenbahnmuseum's trains from Nördlingen** run on lines with regular trains.

### Left for the next parts

- **With Baden-Württemberg, south:** made on 27 December 2026, see below. Its three ends were taken out of the table.
- **With Baden-Württemberg, north:** made on 27 December 2026, see below.

### To look at again

- **April 2027:** whether trains run again between Kempten (Allgäu) Hbf and Pfronten-Steinach, and how often.
- **May 2027:** whether Friedrichshafen Stadt - Lindau-Aeschach closes from 14 May to 9 July.
- **September 2027:** whether special trains run on the Staudenbahn again. A second year makes it Special.
- **November 2027:** whether the round trips on the Localbahn run on 21 November.

## Baden-Württemberg, south

115 routes, entered on 27 December 2026, all approved. EGTRE, the timetable, the atlas (maps 58 and 59), museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **Appenweier:** a triangle of [north junction], [south junction] and [west junction]. The station lies inside it. At [north junction] the lines from Kehl and Bad Griesbach end on their own tracks, up to 29 m from the main line's point.
- **Schliengen - Eimeldingen** is two routes: the old line along the Rhine and the one through the Katzenberg tunnel.
- **Hintschingen [junction] and Hattingen [junction]** are the switches where the lines to Blumberg-Zollhaus and to Singen leave the others.
- **Laupheim West:** a triangle of [north junction], [south junction] and [east junction], as the trains by Laupheim Stadt use both curves.
- **Roßberg [junction]** is the switch where the line to Bad Wurzach leaves the one to Kißlegg.
- **Balingen Süd** is where the line to Schömberg leaves, though its trains start at Balingen.
- **Inzigkofen [junction]** is where the lines from Tuttlingen and Balingen meet, 5 km from Sigmaringen.
- **Hechingen:** the trains to Gammertingen use Hechingen, and a few Hechingen Landesbahn, 60 m away. The line from Eyach ends at Hechingen Landesbahn, as it reaches Hechingen only by a reversal.
- **Not split where each line has its own track to the station:** Rottweil (the lines from Villingen and Tuttlingen, 3.9 km side by side) and Schelklingen (Münsingen and Ehingen, 1 km).
- **Ulm Hauptbahnhof:** the line from Stuttgart goes on to Neu-Ulm at one point. Those from Friedrichshafen and Schelklingen have their own tracks.
- **Horb:** the line from Rottweil ends where the one to Eutingen will go on, and the one to Eyach on the next track.

### Types decided

- **Under repair, with incomplete track:** the Hochrheinbahn Basel Badischer Bahnhof - Erzingen (Baden) and the Wutachtalbahn Lauchringen - Weizen, five routes. Buses run until December 2027, and OSM has the track as under construction. The lines follow OSM's points of it.
- **OSM error:** Gammertingen - Sigmaringen, where OSM still has the bridge at Hermentingen as under construction. The trains were due back on 21 November 2026, and DB's timetable has them on 28 December 2026.
- **Regular, "Summer Sundays":** the lines of the state's Freizeitexpresse, as they lead to towns: Eyach - Hechingen, Balingen Süd - Schömberg, Stockach - Mengen (Biberbahn), Altshausen - Pfullendorf (Räuberbahn) and Roßberg [junction] - Bad Wurzach (Moorbahn).
- **Heritage & tourist:** Haltingen KTB - Kandern, Weizen - Blumberg-Zollhaus, Singen (Hohentwiel) - Arlen-Rielasingen - Ramsen, Warthausen - Ochsenhausen, Amstetten - Oppingen, Amstetten - Gerstetten (a museum society runs all its trains), and the peat railway Haidgauer Torfwerk - Zeiler Torfwerk at Bad Wurzach (a route, though about 1 km long; both decided on 28 December 2026).
- **Lauchringen - Weizen** keeps the one tag "Weekdays", with its few trains on summer Sundays in the note (decided on 28 December 2026).
- **Aulendorf - Kißlegg** is Regular, "Daily", with buses until about the end of March 2027.

### No routes for

- **The freight line round Freiburg:** no diverted passenger trains were found. In October 2026 the ICE trains went by Singen instead.
- **Sigmaringendorf - Bingen - Sigmaringen Hanfertal:** freight. Its last school trains ran in May 1991.
- **Schömberg - Rottweil:** only the first few hundred metres are left.
- **The port railways** of Kehl and Weil am Rhein, and works sidings: freight only.
- **Park, mine, field and garden railways:** Europa-Park, Ravensburger Spieleland, Schauinsland, Rechtenstein, Renchen, Kürnbach and others have notes. No running days were found for Rechtenstein, Renchen or Schauinsland.
- **Steam trains** of the Eisenbahnfreunde Zollernbahn, the 3Seenbahn and the Rebenbummler run on lines with regular trains.

### Left for the next parts

- **With Baden-Württemberg, north:** made on 27 December 2026, see below. Its ends were taken out of the table.
- **With Switzerland:** Basel Badischer Bahnhof - Riehen and - Basel SBB, Trasadingen and Thayngen - Schaffhausen, Schaffhausen - Rafz with Jestetten and Lottstetten in Germany, and the lines beyond Koblenz, Kreuzlingen and Kreuzlingen Hafen.
- **Ramsen - Etzwilen**, in Switzerland: the heritage trains go on there. OSM has 57 m of it near Etzwilen as abandoned (way 240857618), so it will need a line drawn across.
- **With France:** the lines beyond Krimmeri Meinau and Bantzenheim.

### Open ends

| End                     | Point            | The line that ends there |
| ----------------------- | ---------------- | ------------------------ |
| Bantzenheim             | 7.50397,47.81102 | from Neuenburg (Baden)   |
| Basel Badischer Bahnhof | 7.60820,47.56777 | from Grenzach            |
| Basel Badischer Bahnhof | 7.60740,47.56749 | from Weil am Rhein       |
| Koblenz                 | 8.22723,47.60031 | from Waldshut            |
| Kreuzlingen             | 9.16915,47.65270 | from Konstanz            |
| Kreuzlingen Hafen       | 9.18212,47.64927 | from Konstanz            |
| Krimmeri Meinau         | 7.75258,48.56354 | from Kehl                |
| Ramsen                  | 8.82132,47.70779 | from Arlen-Rielasingen   |
| Riehen                  | 7.65204,47.58328 | from Lörrach-Stetten     |
| Thayngen                | 8.70447,47.74554 | from Bietingen           |
| Trasadingen             | 8.43738,47.66563 | from Erzingen (Baden)    |

### To look at again

- **January 2027:** why the timetable data has far fewer trains on Biberach (Riß) - Ulm and Tuttlingen - Sigmaringen from 1 March 2027, and on Rottweil - Horb from about 20 March. No works were found.
- **With the next map data:** re-pick Gammertingen - Sigmaringen, as the bridge at Hermentingen was put right in OSM on 28 December 2026.
- **April 2027:** whether trains run again on Aulendorf - Kißlegg, and the season's dates of the Räuberbahn, the Sauschwänzlebahn, Etzwilen, the Alb-Bähnle and the peat railway.
- **May 2027:** the season's dates of the other summer lines, the closure Friedrichshafen Stadt - Ulm from 14 May to 9 July, and the works between Karlsruhe and Offenburg.
- **July to December 2027:** works on the Schwarzwaldbahn, Hausach - Freudenstadt, Tübingen - Sigmaringen, Sigmaringen - Tuttlingen, Friedrichshafen - Radolfzell, Tuttlingen - Immendingen and Hattingen - Singen, some with closures. The AI notes give the dates.
- **December 2027:** whether trains run again on the Hochrheinbahn and the Wutachtalbahn. Both then need a re-pick on OSM's new track.

## Baden-Württemberg, north

140 routes, entered on 27 December 2026, all approved. EGTRE, the timetable, the atlas (maps 53, 54, 58, 59 and 61), museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **Rastatt - Karlsruhe** is three ways: through the tunnel opened in December 2026 (Rastatt [south junction] - Forchheim (b Karlsruhe) [junction]), by Durmersheim and by Ettlingen West.
- **Triangles, each side a route:** Wiesental, Bruchsal with Rollenberg [junction], Mühlacker, Eutingen im Gäu, and Mannheim-Friedrichsfeld.
- **Bruchsal [junction]** is the switch where the trains to the high-speed line leave the main line, 0.4 km beyond Bruchsal Stegwiesen. Not at Bruchsal Stegwiesen itself, whose one platform is on the line to Ubstadt Ort.
- **Bruchsal - Bretten** takes the shorter of the two curves at Bruchsal, as most of the trains leave from platform 6. The longer one has a note.
- **Mannheim-Käfertal** splits the line Mannheim-Waldhof - Mannheim Hbf by Käfertal, as the one by Luzenberg has the same two ends and is shorter.
- **Ettlingen Erbprinz** is where the link from Ettlingen West joins the Albtalbahn. End it on the south-western track: from the other one, the path goes round the turning loop at Ettlingen Albgaubad.
- **Eppingen [junction]**, 2.5 km beyond Eppingen, is where the lines to Heilbronn and Steinsfurt part.
- **Stuttgart:** Stuttgart Hauptbahnhof is one station for both levels. The S-Bahn's tunnel from Österfeld is a route of its own, tagged "S-Bahn", with the same ends as the Gäubahn. It runs some 280 m past the underground platforms, to end beside the tracks of the surface station. Elsewhere the S-Bahn's tracks count as the routes beside them, also from Nordbahnhof and Bad Cannstatt to the tunnel, where they have a note (decided on 28 December 2026). The Gäubahn has its own tracks into Stuttgart Hauptbahnhof.
- **Wendlingen (Neckar)** is where the high-speed line from Ulm ends for now, with the lines to Plochingen, Nürtingen and Oberlenningen.
- **Tram-trains** have routes only where they have left the tram tracks of Karlsruhe: from Karlsruhe Albtalbahnhof, and from Welschneureuter Straße to Linkenheim [junction].

### Types decided

- **Heritage & tourist:** Rudersberg-Oberndorf - Welzheim (Schwäbische Waldbahn), Weissach - Heimerdingen (GES), Neckarbischofsheim Nord - Hüffenhardt (Krebsbachtalbahn), Neresheim - Katzenstein (Härtsfeld-Museumsbahn) and Klepsau - Dörzbach (Jagsttalbahn; a route, with 1.2 km and six running days, decided on 28 December 2026).
- **Regular, "Summer Sundays":** Maulbronn West - Maulbronn Stadt/Kloster, with the curve at Mühlacker.
- **Regular, "Sundays":** Ettlingen West - Ettlingen Erbprinz, for the leisure trains Bruchsal - Bad Herrenalb, which run all year.
- **Buses in 2027** on many lines, all for less than a year: they stay "Daily", with the dates in their notes.

### No routes for

- **Leopoldshafen - KIT-Campus Nord:** only holders of a staff or visitor pass may enter the site (decided on 28 December 2026). So the Hardtbahn isn't split at Leopoldshafen.
- **The former OEG** (line 5 of the rnv) round Mannheim, Edingen, Heidelberg and Weinheim, and its branch to Heddesheim: a tram (decided on 28 December 2026). Each side of the ring and the branch has a note of its own. The same goes for the Stadtbahn of Stuttgart and the tram tracks at Karlsruhe-Mühlburg and Hochstetten.
- **Curves used only by diverted trains, on days not known:** Stuttgart-Zuffenhausen - Zazenhausen, Kornwestheim yard, Stuttgart Nord and Nürnberger Straße - Untertürkheim.
- **Closed or freight lines:** Bühl (Baden) - Söllingen, Rastatt - Wintersdorf, Ludwigsburg - Markgröningen, Gaildorf West - Untergröningen and Weinheim - Viernheim.
- **Draisines:** the Überwaldbahn and the Kochertal.
- **Museum track under 1 km:** Technoseum and Historische Eisenbahn Mannheim, and the field railways at Wiesloch, Dossenheim and Neckarbischofsheim. The mine railway at Wasseralfingen has a note too.
- **Steam trains** of the UEF, the GES (Nürtingen - Neuffen) and the Dampfnostalgie Karlsruhe run on lines with regular trains.

### Left for the next parts

- **With Hessen, south:** made on 27 December 2026, see below. Its ends were taken out of the table, and Biblis - Mannheim-Waldhof was split at Bürstadt.

### To look at again

- **January 2027:** Sindelfingen - Böblingen, with buses from 11 to 31 January.
- **April 2027:** whether trains run again to Hüffenhardt, closed since the heat of June 2026, and the days of the trains to Maulbronn Stadt/Kloster.
- **May 2027:** whether trains are back on Karlsruhe - Pforzheim - Mühlacker, Pforzheim - Bad Wildbad and Eppingen - Gemmingen.
- **July 2027:** the same for Karlsruhe - Rastatt and the Murgtalbahn, the Frankenbahn and the Murrbahn.
- **December 2027:** the same for Bretten - Eppingen, Goldshöfe - Crailsheim, the Neckartal, Heidelberg - Mannheim and Ulm - Aalen.
- **2029 to 2032:** Filderstadt - Neuhausen (2029), Stuttgart 21 (not before 2031), and the end of the Gäubahn's trains to Stuttgart Hauptbahnhof (spring 2032).

## Rheinland-Pfalz and Saarland

143 routes, 2 of them inactive, entered on 27 December 2026, all approved. EGTRE, the timetable, the atlas (maps 46, 47, 52, 53 and 57), museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **Ludwigshafen (Rhein) Hauptbahnhof** lies inside a triangle, with platforms on all three sides. The lines from Limburgerhof [junction], Frankenthal Hbf and Mannheim Hauptbahnhof all end at the point where the upper and the lower tracks cross, 60 m from the station's dot (decided on 28 December 2026).
- **Trier Hbf** splits the line Karthaus - Trier Hafenstraße as the city's main station, though no other line leaves there (decided on 28 December 2026).
- **Brohl** splits Remagen - Andernach, as the Vulkan-Expreß starts beside the station.
- **Montabaur** splits Siershahn - Staffel and the high-speed line, which have platforms beside each other there, though no track joins them (28 December 2026).
- **Triangles, each side a route:** Hochspeyer, Wemmetsweiler, Konz with Kreuz Konz and Karthaus, Mainz Nord and Koblenz-Kesselheim.
- **Ockenheim [junction]** is where the lines from Gensingen-Horrweiler to Bingen(Rhein) Stadt and Gau-Algesheim part, after 4 km side by side.
- **Limburgerhof [junction]:** the lines from Schifferstadt and Böhl-Iggelheim join there, on neighbouring tracks.
- **Koblenz:** Koblenz-Horchheim [junction] and Koblenz-Pfaffendorf [junction] are the two ends of the way from Koblenz Hbf to the right bank. Neuwied [junction], 1.5 km beyond Neuwied, is where the lines to Koblenz-Lützel and Koblenz-Ehrenbreitstein part. Neuwied itself is no split.
- **Staffel - Limburg (Lahn)** is 5.3 km long for 2 km in a straight line, as the line goes round in a wide curve.
- **Walpershofen Mitte** is where the Saarbahn's tram-trains leave the railway from Lebach. Saarbrücken-Brebach is where they join the line to Sarreguemines.

### Types decided

- **Heritage & tourist:** Elmstein - Lambrecht (Pfalz) (Kuckucksbähnel), Eiswoog - Ramsen West (Stumpfwaldbahn), Linz (Rhein) - Kalenborn (Kasbachtalbahn), Engeln - Brohl B.E. (Vulkan-Expreß) and Ottweiler (Saar) - Schwarzerden (Ostertalbahn; it stays open, though the district ends its lease on 31 December 2026, decided on 28 December 2026).
- **Special, "Once a year":** Bouzonville - Niedaltdorf, for the Good Friday market.
- **Regular, only in summer:** Hinterweidenthal Ost - Bundenthal-Rumbach, and the curve Hochspeyer [north junction] - Hochspeyer [east junction].
- **Inactive:** Konz Mitte - Kreuz Konz and Koblenz-Moselweiß - Koblenz-Lützel, curves that lost their trains in April 2025 and March 2026.
- **Long closures** for less than a year (the Sieg line to July 2027, the Eifel line to November 2027): the lines keep their tags, with the dates in their notes.

### No routes for

- **Zellertalbahn** Monsheim - Langmeil: closed since 2017, with works planned from March to September 2027, and no date for the trains. A note alone (decided on 28 December 2026).
- **Ramsen - Eiswoog**, the standard-gauge line: closed since 2025 for a damaged bridge. Its track isn't in OSM's map, so it can't be an inactive route. The note of Ramsen - Grünstadt says so.
- **Ludwigshafen (Rhein) Hbf - Ludwigshafen(Rhein) BASF Nord:** only holders of a works pass may leave the platforms (decided on 28 December 2026).
- **Brexbachtalbahn** Engers - Siershahn: the society's site says that no trips run, as only Grenzau - Siershahn is open, and for goods trains alone.
- **Losheim's museum railway:** no trains since September 2022.
- **Lines without passenger trains:** the Aartalbahn, Siershahn - Altenkirchen, Montabaur - Wallmerod, Scheuerfeld - Weitefeld, Dillingen - Lebach-Jabach, Saarbrücken - Großrosseln and Bitburg-Erdorf - Bitburg. The Hunsrückquerbahn, Langenlonsheim - Büchenbeuren, has goods trains again since 2025.
- **Ways used only by diverted trains, on days not known:** Koblenz-Pfaffendorf - Niederlahnstein, the single line Koblenz-Lützel - Urmitz Rheinbrücke, and the second line past the yard at Trier-Ehrang.
- **Draisines:** the Glantal (Altenglan - Staudernheim) and Westheim - Bornheim (Pfalz).
- **Rhein-Haardtbahn**, Bad Dürkheim - Ludwigshafen-Oggersheim: a tram.
- **Field railways:** Serrig (a loop of 1.2 km, summer Sundays; a note alone, decided on 28 December 2026), Losheim am See (Bruchwaldbahn), Guldental and Lingenfeld. The DB Museum at Koblenz-Lützel has only short rides in the yard.

### Left for the next parts

- **With Hessen, south:** made on 27 December 2026, see below. Its ends were taken out of the table.
- **With Hessen, north:** made on 27 December 2026, see below. Its ends were taken out of the table.
- **With Nordrhein-Westfalen:** Linz (Rhein) - Troisdorf and Au (Sieg) - Siegburg, the lines beyond Bonn Hbf, Euskirchen and Siegen Hbf, and the Oleftalbahn, Kall - Hellenthal, whose site couldn't be read. Kall is split for it already.
- **The high-speed line Köln - Rhein/Main** with Montabaur: made with Hessen, south, as far as Siegburg/Bonn.

### Open ends

| End          | Point            | The line that ends there |
| ------------ | ---------------- | ------------------------ |
| Au (Sieg)    | 7.65663,50.77379 | from Betzdorf (Sieg)     |
| Bonn Hbf     | 7.09654,50.73192 | from Remagen             |
| Euskirchen   | 6.79217,50.65783 | from Kall                |
| Linz (Rhein) | 7.27610,50.56926 | from Neuwied [junction]  |

### To look at again

- **March 2027:** whether buses run on Neustadt-Böbig - Bad Dürkheim (a press report has it closed from March to September), the Good Friday trains to Bouzonville on 26 March, and the Kasbachtalbahn's days.
- **April 2027:** the days of the trains on the curve at Hochspeyer and on the Vulkan-Expreß.
- **May 2027:** whether trains run to Bundenthal-Rumbach, and how far, and whether the Ostertalbahn still runs. The district ends its lease on 31 December 2026.
- **July 2027:** whether trains are back on the Sieg line, Au (Sieg) - Siegen.
- **December 2027:** whether trains are back between Gerolstein and Euskirchen, and to Eiswoog, and whether the new timetable uses the two inactive curves.
- **January 2028:** the days of the Kuckucksbähnel.

## Hessen, south

114 routes, 2 of them inactive, entered on 27 December 2026, all approved. EGTRE, the timetable, museum and narrow-gauge track in OSM and the web were gone through. The count has the one route more that each of the splits at Elm and Bürstadt made. The high-speed line to Köln was entered with it, as far as Siegburg/Bonn.

### Where lines are split

- **Wächtersbach** splits the line Gelnhausen - Schlüchtern, as the inactive line to Bad Orb starts beside the station.
- **Frankfurt (Main) Hauptbahnhof** is one station for both levels, and no name has "(tief)". The S-Bahn's tracks from Galluswarte and Niederrad to the tunnel run within 40 m of the other trains', so they have a note alone. Its ways from Griesheim and to Ostendstraße are routes of their own, on the tunnel's tracks (decided on 28 December 2026).
- **Frankfurt Mainzer Landstraße [junction]** is where the line from Höchst and the direct line from Rödelheim meet before the main station.
- **The two bridges over the Main:** the routes by Niederrad take the Niederräder Brücke, and those by Stresemannallee and Louisa the Main-Neckar-Brücke. The timetable doesn't tell which way a train takes.
- **Frankfurt Forsthaus [junction]**, on the line from Stadion to Frankfurt (Main) Süd, is where the curves to Louisa and Niederrad leave. Long-distance trains that go on towards Hanau come into the main station by Louisa and leave it by Niederrad (DB InfraGO's plan for the Frankfurt node, May 2026), and every other RB58 between the main station and Süd runs by Niederrad. The curve from Niederrad joins 0.3 km further west, and has no junction of its own.
- **Frankfurt am Main Flughafen:** the long-distance station and the regional station are two ends, each with its own line to Stadion. Raunheim [south junction] and [north junction] are the two ends of the link from the Mainz line to the high-speed line.
- **Mainz-Kostheim [junction]** is where the lines from Mainz-Kastel, Mainz Nord, Hochheim (Main) and Mainz-Bischofsheim meet.
- **Wiesbaden Kinzenberg [junction]** is where the high-speed line to Breckenheim [junction] leaves the Ländchesbahn.
- **Elm [junction]** is where the old line from Schlüchtern, now inactive, meets Flieden - Burgsinn.
- **Bürstadt:** the Riedbahn and the Nibelungenbahn cross on two levels, and all four routes end at the crossing point.
- **Side by side for over 3 km, on tracks of their own:** Burgsinn [east junction] - Fulda with Flieden - Fulda (6.1 km) and with Elm [junction] - Burgsinn (3.9 km).

### Types decided

- **Heritage & tourist:** Wiesbaden-Dotzheim - Wiesbaden Ost (Aartalbahn), Bad Schwalbach Moorbadehaus - Moorgruben (Kurbahn) and Frankfurt Kaiserdamm - Frankfurt Rebstöcker Wald (Feldbahnmuseum), each "A few times a year".
- **Special, "Excursions":** Frankfurt-Griesheim [junction] - Frankfurt Osthafen, the harbour line.
- **Regular, "Night trains only":** Frankfurt (Main) Galluswarte - Frankfurt-Niederrad and - Frankfurt-Louisa, one for each direction of the night train between Hamburg and Zürich.
- **Regular, "Weekdays", with a few trains:** Wiesbaden Kinzenberg [junction] - Breckenheim [junction], Kelsterbach - Frankfurt am Main Stadion, and Frankfurt-Rödelheim - Frankfurt Mainzer Landstraße [junction].
- **Inactive:** Schlüchtern - Elm [junction] (no trains since the diversions ended on 12 December 2026; it stays so unless a diversion turns up, decided on 28 December 2026) and Wächtersbach Kleinbahnhof - Bad Orb (its last trains ran on 1 November 2026).

### No routes for

- **Bad Soden (Taunus) - Frankfurt-Höchst:** closed since March 2024 for the Regionaltangente West, which opens at the end of 2030 at the earliest (decided on 28 December 2026).
- **Bad Nauheim Nord - Münzenberg:** no regular trains since 2022 (decided on 28 December 2026).
- **Aartalbahn** beyond Wiesbaden-Dotzheim: no trains since 2009. Reopening of the southern part is discussed, for 2028 or 2029.
- **Wölfersheim-Södel - Hungen**, the rest of the Horlofftalbahn: no trains since 2003, planned to reopen in December 2028.
- **Butzbach Ost - Griedel** and Griedel - Pohlgöns, Reinheim - Groß Bieberau, and Darmstadt Ost - Bessunger Forsthaus: freight or out of use.
- **Ways used only by diverted trains, on days not known:** Großkrotzenburg - Hanau Nord, Frankfurt-Niederrad - Frankfurt-Höchst, Frankfurt am Main Stadion - Neu Isenburg, the two curves at Groß Gerau, and Weiterstadt - Darmstadt-Kranichstein past Darmstadt Hauptbahnhof.
- **Darmstadt-Kranichstein's museum shuttles** from Darmstadt Hauptbahnhof, on 6, 8 and 9 May 2027: they run mostly over lines that have routes, and the museum's note names them.
- **Trams, metros and people movers:** the U-Bahn in Frankfurt, the former OEG at Viernheim, the two at the airport and at the Squaire, and the Nerobergbahn in Wiesbaden.

### Left for the next parts

- **With Hessen, north:** made on 27 December 2026, see below. The line from Friedberg (Hess) runs on to Großen-Linden [junction].
- **With Nordrhein-Westfalen:** the high-speed line beyond Siegburg/Bonn.

### Open ends

| End           | Point            | The line that ends there    |
| ------------- | ---------------- | --------------------------- |
| Siegburg/Bonn | 7.20318,50.79352 | from Breckenheim [junction] |

### To look at again

- **March 2027:** the harbour line's days, still provisional.
- **April and May 2027:** the days of the Kurbahn and of the Aartalbahn, whether trains are back between Hungen and Nidda, and whether anybody runs Bad Nauheim Nord - Münzenberg or the Bad Orb railway.
- **July 2027:** whether the high-speed line to Köln is open again after the works announced from 15 May to 9 July.
- **December 2027:** whether diverted trains have used Schlüchtern - Elm [junction]. None are planned during the overhaul Hanau - Fulda, as Schlüchtern lies in the closed section.
- **February and March 2028:** the overhaul Hanau - Fulda (August 2027 to February 2028), which also closes Fulda - Flieden - Burgsinn from 15 October 2027, and a date for Bad Soden (Taunus) - Frankfurt-Höchst.
- **December 2028:** whether trains run on from Wölfersheim-Södel to Hungen.

## Hessen, north

43 routes, entered on 27 December 2026, all approved. EGTRE, the timetable, the atlas (maps 47, 48, 53 and 54), museum and narrow-gauge track in OSM and the web were gone through. Lines were entered as far as Göttingen, Warburg (Westf), Brilon Wald, Erndtebrück and Siegen Hauptbahnhof, all outside Hessen.

### Where lines are split

- **Großen-Linden [junction]** is the switch, 2.2 km north of the station, where the way past Gießen to Dutenhofen leaves the line to Gießen.
- **Lahntal-Sarnau [junction]** is where the lines to Erndtebrück and Korbach part. The trains to Korbach pass Lahntal-Sarnau without a platform, so the station is no end.
- **Kassel:** the lines from the north meet at Vellmar-Obervellmar and Vellmar-Niedervellmar, and each has one route to Kassel-Wilhelmshöhe and one to Kassel Hauptbahnhof. Vellmar-Niedervellmar - Fuldatal-Ihringshausen is one route for the high-speed line and the old line beside it.
- **Bebra [junction]**, 3.1 km south of Bebra, and Ronshausen [junction] are the ends of the curve past Bebra.
- **Eschwege** is a triangle: [south junction], [north junction] and Eschwege-Niederhone. The trains between Bebra and Göttingen run to Eschwege and back.
- **Side by side for over 3 km, on tracks of their own, on the way into a main station:** Kassel-Wilhelmshöhe - Fulda with Kassel-Wilhelmshöhe - Baunatal-Guntershausen (5 km), Kassel-Wilhelmshöhe - Vellmar-Niedervellmar with Kassel-Wilhelmshöhe - Vellmar-Obervellmar (4.5 km), Fulda - Gersfeld (Rhön) with the lines from Flieden and Burgsinn (4.3 and 5 km), and Dutenhofen - Gießen with Dutenhofen - Großen-Linden [junction] (3.1 km).

### Types decided

- **Heritage & tourist:** Naumburg (Kassel) - Kassel-Wilhelmshöhe Hessencourrier, "A few times a year".
- **Special, "Diversions":** Eschwege [south junction] - Eschwege [north junction], for long-distance trains at night until 4 February 2027.
- **Tram-trains:** Vellmar-Obervellmar - Kassel Hauptbahnhof is the one route that only the RegioTram uses. It goes on from Kassel Hauptbahnhof along the city's tram tracks, which have no route.
- **Fulda - Bebra** is closed from 5 February to 14 May 2027. Its routes keep their type, and the notes say that buses run.

### No routes for

- **Bebra, the direct tracks** from the line from Kassel into the eastern side of the station: the route takes the curve to the western platforms, where the trains to Fulda stop (decided on 28 December 2026). Many trains towards Kassel leave from the eastern ones.
- **Freight only, or no trains:** Bad Hersfeld - Breitenbach (Herzberg), Gerstungen - Heimboldshausen - Hattorf (one excursion, on 8 August 2026), Kirchhain - Nieder Ofleiden, Frankenberg (Eder) - Battenberg, Wallau (Lahn) - Breidenbach, Kerkerbach - Dehrn and Dillenburg's Dietzhölztalbahn.
- **Lumdatalbahn**, Lollar - Mainzlar: no regular trains since 1981, to reopen about 2031.
- **Lossetalbahn**, Kassel - Hessisch Lichtenau: a tram.
- **Museum railways with short rides:** Eisenbahnfreunde Bebra (under 1 km from end to end), Fortuna (about 1.3 km in OSM, 2.5 km by the museum's page) and Borken (not running). Fortuna stays a note (decided on 28 December 2026). The Eder-Draisine has rail carts only.
- **Yards and works sidings** were not searched for by name.

### Left for the next parts

- **With Nordrhein-Westfalen:** the lines beyond Siegen Hauptbahnhof, Erndtebrück, Brilon Wald and Warburg (Westf). The link past Siegen, Siegen-Weidenau - Siegen Ost, has no regular trains.
- **With Niedersachsen:** the lines beyond Göttingen, and the Oberweser line by Bad Karlshafen and Vernawahlshausen.

### Open ends

| End                 | Point            | The line that ends there                   |
| ------------------- | ---------------- | ------------------------------------------ |
| Brilon Wald         | 8.57675,51.35000 | from Korbach Hauptbahnhof                  |
| Erndtebrück         | 8.25516,50.99090 | from Lahntal-Sarnau [junction]             |
| Göttingen           | 9.92565,51.53687 | from Fuldatal-Ihringshausen, the fast line |
| Göttingen           | 9.92612,51.53670 | from Eichenberg [north junction]           |
| Siegen Hauptbahnhof | 8.01578,50.87545 | from Betzdorf (Sieg) and Haiger            |
| Warburg (Westf)     | 9.16404,51.49288 | from Vellmar-Obervellmar                   |

### To look at again

- **April 2027:** the running days of the Hessencourrier, and whether its association goes on.
- **May 2027:** whether trains are back between Fulda and Bebra, whether the works between Marburg (Lahn) and Cölbe (16 to 18 May) took longer, and the number of trains on the fast line.
- **June 2027:** whether trains are diverted past Eschwege at night again.
