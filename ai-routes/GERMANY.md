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

- **With the west:** made, see below: Freiberg - Chemnitz, Riesa - Oschatz and - Döbeln, Döbeln - Nossen (excursions in 2025 and 2026: https://eisenbahn-um-nossen.de), the rest of the Zellwaldbahn (Freiberg - Großvoigtsberg, several times in 2026), and Nossen - Riesa.
- **With Brandenburg:** made on 26 December 2026. Falkenberg - Zeithain [junction] is Special with the tag "Diversions", and Knappenrode - Spremberg is freight only.

### Open ends

None. Its ends were joined by Sachsen, west.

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
- **With Bayern:** Hof, made with Bayern, north, see below.

### Open ends

None. They were joined by Sachsen-Anhalt, Thüringen and Bayern, north.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **December 2027:** whether special trains ran Eilenburg - Bad Düben - Pretzsch or Beucha - Trebsen.

## Brandenburg

112 routes, 7 of them inactive, entered and approved on 26 December 2026, but for the 4 more that the diversions at Werder (Havel) made on 30 December. EGTRE, the timetable, the atlas (maps 44, 45, 49, 50 and 51), museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **The ring round Berlin** is split where a line used by trains joins or leaves it: Priort, Elstal, Falkenhagen and Hennigsdorf [junction] in the north-west, Golm and Potsdam Pirschheide [junction] in the west, and Genshagener Heide [west] and [east], Glasower Damm [west], [east] and [north], and Eichwalde [west] and [north junction] in the south.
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

- **Diversions without dates**, which only EGTRE names: the ring at Hennigsdorf, Michendorf - Saarmund, the curves at Wilhelmshorst, Brieselang, Ferch-Lienewitz, Werbig and Doberlug-Kirchhain, and the direct curve Großbeeren - Saarmund.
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

111 routes, 3 of them inactive, all approved, but for the 12 that the diversions at Grünau, Karow and Biesdorf made, moved or split on 30 December. Entered on 26 December 2026 as 113, and reworked on 27 December, when the S-Bahn lost its routes beside other lines. EGTRE, the timetable, the atlas (map 51), museum and narrow-gauge track in OSM and the web were gone through.

### Where lines are split

- **Berlin Hbf** is one end for both levels, at the point where their tracks cross.
- **Berlin Ostkreuz - Berlin-Lichtenberg** is two routes, as the trains from the low level, the S-Bahn among them, and those from the high level take ways of their own.
- **Grünauer Kreuz** has Grünau [north], [south] and [west junction], and Adlershof [junction] on the line to Berlin-Schöneweide. The lines from there and from Wuhlheide meet at a switch some 200 m past Grünau, and are split at the station instead (decided on 27 December 2026). The S-Bahn to the airport starts at Adlershof [junction] too, some 500 m before its tracks leave.
- **Karow** has a triangle: Karow [west] and [east junction] on the ring, and Blankenburg [junction] on the line to Berlin Gesundbrunnen.
- **Biesdorfer Kreuz and Wuhlheide:** Friedrichsfelde Ost, Springpfuhl, Biesdorf [junction], and Wuhlheide [north], [south], [east] and [west junction]. The outer ring runs from Springpfuhl to Biesdorf [junction] and Wuhlheide [north] and [south junction]. The long curves without trains have notes alone.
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
- **Special, "Diversions":** the old line by Schönefeld on both sides of the stretch that the S-Bahn uses, Grünau [west junction] to Adlershof [junction] and Grünau [north junction], and Friedrichsfelde Ost - Biesdorf [junction] - Wuhlheide [north junction] - Wuhlheide [east junction]. All have diverted trains with dates in the timetable to March 2027. So has the curve Grünau [west junction] - Grünau, on 9 and 10 January and 8 and 9 February 2027. The curve Blankenburg [junction] - Karow [east junction] is inactive, as its last trains known ran on 11 December 2026. So are Springpfuhl - Biesdorf [junction] and Wuhlheide [north junction] - Wuhlheide [south junction], used by an RE2 and an RE3 late that day (all entered on 30 December 2026). The old line by Schönefeld stays Special while it has them (decided on 27 December 2026).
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

None. Büchen and Lübeck Hbf were joined by Schleswig-Holstein and Hamburg.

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
- **With Niedersachsen:** made with Niedersachsen, east, on 28 December 2026, see below. All four open ends are joined. Uelzen - Stendal Hbf was split at Wieren, where the line to Braunschweig leaves: it is Wieren - Stendal Hbf now.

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

- **With Bayern:** made with Bayern, north, see below: the rest of the fast line to Bamberg, the lines at Coburg, Mellrichstadt - Schweinfurt, and Hochstadt-Marktzeuln - Lichtenfels.
- **With Hessen:** made on 27 December 2026, see below, with Eichenberg - Göttingen. Its ends were taken out of the table.
- **With Niedersachsen:** made with Niedersachsen, east, on 28 December 2026, see below. Herzberg (Harz) is joined.

### Open ends

None. They were joined by Bayern, north.

### To look at again

- **April 2027:** whether trains run between Crossen an der Elster and Zeitz again. The timetable has none from 8 March to its end, and no announcement was found.
- **April 2027:** what became of the Wismut's railway after the trip of 6 March.
- **December 2027:** whether excursion trains ran to Themar and Ohrdruf again, and whether Roßleben - Artern has a date.

## Bayern, north

142 routes, entered on 27 December 2026, all approved then. EGTRE, the timetable, the atlas (maps 54, 55 and 56), museum and narrow-gauge track in OSM and the web were gone through.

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

121 routes, entered on 27 December 2026, all approved, but for the 3 more that the diversion Olching - Feldmoching made on 30 December. EGTRE, the timetable, the atlas (maps 60 and 61), museum and narrow-gauge track in OSM and the web were gone through.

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

- **The curves of the northern ring line at München**, whose western half has a route, Olching - Feldmoching (an ICE on the nights of 4 to 6 February 2027), the link from Daglfing to Trudering and the freight tracks at Laim: diversions without dates. The steam trains of December also use the tracks at Laim, close beside the route.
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
- **With Switzerland:** all ends were joined with its north and east (30 December 2026). Jestetten and Lottstetten are on its route Eglisau - Neuhausen.
- **With France:** the lines beyond Krimmeri Meinau and Bantzenheim.

### Open ends

| End             | Point            | The line that ends there |
| --------------- | ---------------- | ------------------------ |
| Bantzenheim     | 7.50397,47.81102 | from Neuenburg (Baden)   |
| Krimmeri Meinau | 7.75258,48.56354 | from Kehl                |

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
- **Curves used only by diverted trains, on days not known:** Stuttgart-Zuffenhausen - Zazenhausen, Kornwestheim yard, Stuttgart Nord and Nürnberger Straße - Untertürkheim. Night trains between Singen and Ludwigsburg don't call at Stuttgart Hbf on 2 and 3 January 2027. They may use the curve at Stuttgart Nord or go by Renningen, so it has a note alone.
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

143 routes, 2 of them inactive, entered on 27 December 2026, all approved, but for Niederlahnstein - Koblenz-Pfaffendorf [junction] of 30 December. EGTRE, the timetable, the atlas (maps 46, 47, 52, 53 and 57), museum and narrow-gauge track in OSM and the web were gone through.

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
- **Ways used only by diverted trains, on days not known:** the single line Koblenz-Lützel - Urmitz Rheinbrücke, and the second line past the yard at Trier-Ehrang.
- **Draisines:** the Glantal (Altenglan - Staudernheim) and Westheim - Bornheim (Pfalz).
- **Rhein-Haardtbahn**, Bad Dürkheim - Ludwigshafen-Oggersheim: a tram.
- **Field railways:** Serrig (a loop of 1.2 km, summer Sundays; a note alone, decided on 28 December 2026), Losheim am See (Bruchwaldbahn), Guldental and Lingenfeld. The DB Museum at Koblenz-Lützel has only short rides in the yard.

### Left for the next parts

- **With Hessen, south:** made on 27 December 2026, see below. Its ends were taken out of the table.
- **With Hessen, north:** made on 27 December 2026, see below. Its ends were taken out of the table.
- **With Nordrhein-Westfalen:** made with Arnsberg and Köln on 28 December 2026, see below. Its ends were taken out of the table. The Oleftalbahn, Kall - Hellenthal, got no route, so Trier Hafenstraße - Euskirchen isn't split at Kall (decided on 28 December 2026).
- **The high-speed line Köln - Rhein/Main** with Montabaur: made with Hessen, south, as far as Siegburg/Bonn.

### Open ends

None. They were joined by Nordrhein-Westfalen, Köln.

### To look at again

- **March 2027:** whether buses run on Neustadt-Böbig - Bad Dürkheim (a press report has it closed from March to September), the Good Friday trains to Bouzonville on 26 March, and the Kasbachtalbahn's days.
- **April 2027:** the days of the trains on the curve at Hochspeyer and on the Vulkan-Expreß.
- **May 2027:** whether trains run to Bundenthal-Rumbach, and how far, and whether the Ostertalbahn still runs. The district ends its lease on 31 December 2026.
- **July 2027:** whether trains are back on the Sieg line, Au (Sieg) - Siegen.
- **December 2027:** whether trains are back between Gerolstein and Euskirchen, and to Eiswoog, and whether the new timetable uses the two inactive curves.
- **January 2028:** the days of the Kuckucksbähnel.

## Hessen, south

118 routes, 2 of them inactive, entered on 27 December 2026, all approved then. Those that the diversion at Raunheim made or split on 30 December wait for approval. EGTRE, the timetable, museum and narrow-gauge track in OSM and the web were gone through. The count has the one route more that each of the splits at Elm and Bürstadt made. The high-speed line to Köln was entered with it, as far as Siegburg/Bonn.

### Where lines are split

- **Wächtersbach** splits the line Gelnhausen - Schlüchtern, as the inactive line to Bad Orb starts beside the station.
- **Frankfurt (Main) Hauptbahnhof** is one station for both levels, and no name has "(tief)". The S-Bahn's tracks from Galluswarte and Niederrad to the tunnel run within 40 m of the other trains', so they have a note alone. Its ways from Griesheim and to Ostendstraße are routes of their own, on the tunnel's tracks (decided on 28 December 2026).
- **Frankfurt-Höchst**, not Frankfurt-Höchst Farbwerke, 1.1 km before it, splits the lines from Niedernhausen and Mainz-Kostheim (decided on 28 December 2026).
- **Frankfurt Mainzer Landstraße [junction]** is where the line from Höchst and the direct line from Rödelheim meet before the main station.
- **The two bridges over the Main:** the routes by Niederrad take the Niederräder Brücke, and those by Stresemannallee and Louisa the Main-Neckar-Brücke. The timetable doesn't tell which way a train takes.
- **Frankfurt Forsthaus [junction]**, on the line from Stadion to Frankfurt (Main) Süd, is where the curves to Louisa and Niederrad leave. Long-distance trains that go on towards Hanau come into the main station by Louisa and leave it by Niederrad (DB InfraGO's plan for the Frankfurt node, May 2026), and every other RB58 between the main station and Süd runs by Niederrad. The curve from Niederrad joins 0.3 km further west, and has no junction of its own.
- **Frankfurt am Main Flughafen:** the long-distance station and the regional station are two ends, each with its own line to Stadion. Raunheim [south junction] and [north junction] are the two ends of the link from the Mainz line to the high-speed line. Raunheim [west junction] and Kelsterbach [junction] are those of the curve from the high-speed line to Kelsterbach.
- **Mainz-Kostheim [junction]** is where the lines from Mainz-Kastel, Mainz Nord, Hochheim (Main) and Mainz-Bischofsheim meet.
- **Wiesbaden Kinzenberg [junction]** is where the high-speed line to Breckenheim [junction] leaves the Ländchesbahn.
- **Elm [junction]** is where the old line from Schlüchtern, now inactive, meets Flieden - Burgsinn.
- **Bürstadt:** the Riedbahn and the Nibelungenbahn cross on two levels, and all four routes end at the crossing point.
- **Side by side for over 3 km, on tracks of their own:** Burgsinn [east junction] - Fulda with Flieden - Fulda (6.1 km) and with Elm [junction] - Burgsinn (3.9 km).

### Types decided

- **Heritage & tourist:** Wiesbaden-Dotzheim - Wiesbaden Ost (Aartalbahn), Bad Schwalbach Moorbadehaus - Moorgruben (Kurbahn) and Frankfurt Kaiserdamm - Frankfurt Rebstöcker Wald (Feldbahnmuseum), each "A few times a year".
- **Special, "Diversions":** Raunheim [west junction] - Kelsterbach [junction], for ICE 524 on 22 February 2027. Both lines were split for it on 30 December 2026.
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
- **Past Hanau Hauptbahnhof**, Wolfgang (Kr Hanau) - Großkrotzenburg has a route since 30 December 2026 (Special, "Diversions"): an RE54 takes it on 10 February 2027 and reverses at Wolfgang. The lines from Hanau Hbf split at both stations for it. The curve to Hanau Nord has no dates of its own.
- **Ways used only by diverted trains, on days not known:** Frankfurt-Niederrad - Frankfurt-Höchst, Frankfurt am Main Stadion - Neu Isenburg, the two curves at Groß Gerau, and Weiterstadt - Darmstadt-Kranichstein past Darmstadt Hauptbahnhof.
- **Darmstadt-Kranichstein's museum shuttles** from Darmstadt Hauptbahnhof, on 6, 8 and 9 May 2027: they run mostly over lines that have routes, and the museum's note names them.
- **Trams, metros and people movers:** the U-Bahn in Frankfurt, the former OEG at Viernheim, the two at the airport and at the Squaire, and the Nerobergbahn in Wiesbaden.

### Left for the next parts

- **With Hessen, north:** made on 27 December 2026, see below. The line from Friedberg (Hess) runs on to Großen-Linden [junction].
- **With Nordrhein-Westfalen:** made with Köln on 28 December 2026, see below: the high-speed line beyond Siegburg/Bonn.

### Open ends

None. Siegburg/Bonn was joined by Nordrhein-Westfalen, Köln.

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

- **With Nordrhein-Westfalen:** made with Arnsberg on 28 December 2026, see below. Its ends were taken out of the table. The line from Warburg to Altenbeken came with Münster and Detmold.
- **With Niedersachsen:** made with Niedersachsen, east, on 28 December 2026, see below. Both ends at Göttingen are joined. The line by Bad Karlshafen came with Münster and Detmold, as far as Vernawahlshausen.

### To look at again

- **April 2027:** the running days of the Hessencourrier, and whether its association goes on.
- **May 2027:** whether trains are back between Fulda and Bebra, whether the works between Marburg (Lahn) and Cölbe (16 to 18 May) took longer, and the number of trains on the fast line.
- **June 2027:** whether trains are diverted past Eschwege at night again.

## Nordrhein-Westfalen, Arnsberg

99 routes, 4 of them inactive, entered on 28 December 2026, approved the same day. EGTRE, the timetable, the atlas (maps 46, 47, 48 and 53), museum and narrow-gauge track in OSM, sauerlandbahnen.info (the history of every line in the south of the part) and the web were gone through. Lines were entered as far as Essen, Gelsenkirchen, Gladbeck-Zweckel, Recklinghausen, Dülmen, Münster, Rheda-Wiedenbrück, Paderborn, Wuppertal-Oberbarmen and Gummersbach-Dieringhausen, all outside the Regierungsbezirk.

### Where lines are split

- **Bochum-Langendreer** is a triangle, with a [west junction], an [east junction] and a [south junction]. The S-Bahn passes it on a line of its own, Bochum Hauptbahnhof - Dortmund-Dorstfeld, by Bochum-Langendreer West, which has no junction there.
- **Dortmund-Dorstfeld:** the two S-Bahn lines cross on two levels, and all routes end at the crossing point. Dülmen is the same, with the lines from Lünen and to Münster.
- **Dortmund-Huckarde [junction]** is where the lines to Dortmund-Mengede and Castrop-Rauxel Süd part, after 2.9 km side by side.
- **Herne** has four points: the station, and a [west], [south] and [east junction]. The triangle west of the station joins the lines to Recklinghausen Süd and Bochum, and the line from Castrop-Rauxel Süd joins at the [east junction].
- **Hagen-Kabel [junction]** is where the lines to Schwerte (Ruhr) and Iserlohn-Letmathe part.
- **Hagen-Eckesey** is a triangle north of Hagen Hbf. At the [south junction] the lines to Hagen-Vorhalle, Dortmund Signal-Iduna-Park and Hagen-Kabel part, after 2.7 km side by side. At the [north junction] the curve from Hagen-Vorhalle comes in beside the line to Hagen-Kabel, for 2.5 km. One route covers all the tracks on each of the two stretches (decided on 28 December 2026).
- **Schwerte:** [north junction] and [east junction] are the ends of the curve that the trains between Dortmund and Winterberg take. At Schwerte (Ruhr) itself the routes go on in pairs, as the trains do: Hagen-Kabel [junction] with the [east junction], and Iserlohn with the [north junction].
- **Unna:** the S-Bahn from Unna-Königsborn ends on a track of its own, with no switch to the others. The line to Soest starts 4 m beside the one from Holzwickede, as on one track it would share 800 m with the line to Hamm.
- **Nuttlar [junction]** is where the branch to Winterberg leaves, 1.8 km from Bestwig.
- **Warburg [junction]**, 3.4 km from Warburg (Westf), is where the lines from Brilon Wald and Altenbeken come together. The route from Altenbeken starts there, on the track of Warburg [junction] - Warburg (Westf). Warburg (Westf) itself is an end because the RE17 terminates there.
- **Schwelm - Hagen Hbf** is two routes, by Ennepetal and by Gevelsberg Hbf (the S-Bahn), with ends on tracks of their own. So are the lines between Witten and Dortmund (by Bochum-Langendreer and by Witten-Annen Nord) and between Bochum and Essen (the S-Bahn goes by Essen-Steele Ost).
- **Lippstadt and Beckum-Neubeckum** split the main lines for the excursions of the WLE, which start beside the stations.
- **Aue-Wingeshausen and Listerscheid** are where the trains end while the line beyond is closed.
- **Bochum-Engelsburg [junction]**, 3.5 km west of Bochum Hauptbahnhof, is where the main line from Essen and the S-Bahn's line by Essen-Steele Ost come together. One route covers both from there (decided on 28 December 2026).

### Types decided

- **Heritage & tourist:** Bochum-Dahlhausen Eisenbahnmuseum - Bochum-Dahlhausen and Hattingen (Ruhr) - Wengern Ost (Ruhrtalbahn; its museum trains share the S-Bahn's line in between), Hüinghausen - Köbbinghauser Hammer (Sauerländer Kleinbahn) and Dortmund Ellinghauser Straße - Dortmund Rheinische Straße (Nahverkehrsmuseum), each "Regularly in summer", and Hamm (Westf) Süd RLG - Lippborg-Heintrop (Museumseisenbahn Hamm), "A few times a year".
- **Dortmund's museum line** runs historic trams, with a generator wagon for their power, on a former works railway that is a railway in OSM and by law. So it has a route, and not the note that trams get.
- **Special, "Excursions":** Beckum-Neubeckum - Lippstadt ("Once a year": trips in December as far as Wadersloh) and Lippstadt - Warstein (trips in January 2025 and January 2026), goods lines of the WLE.
- **Inactive:** Aue-Wingeshausen - Bad Berleburg (bridges, until 2029), Olpe - Listerscheid (bridges, until mid-2027 at the earliest) and Unna - Fröndenberg (embankment, until 2028).
- **Long closures** of less than a year keep their type, with the dates in their notes: Listerscheid - Finnentrop until 28 February 2027, the lines round Recklinghausen from 5 February to 14 May 2027, and the Obere Ruhrtalbahn between Arnsberg-Neheim-Hüsten and Meschede from 1 February to 21 March 2027.

### No routes for

- **Muttenthalbahn** in Witten: a museum railway of 600 mm gauge, under 1 km.
- **Meinerzhagen - Krummenerl:** no trains since the flood of July 2021 but for an excursion in 2023.
- **Röhrtalbahn**, Neheim-Hüsten - Sundern: the plan to bring passenger trains back was dropped in July 2026.
- **Belecke - Rüthen** (Möhnetalbahn), **Hagen-Haspe - Ennepetal-Altenvoerde**, **Neheim-Hüsten - Arnsberg Süd**, **Siegen-Weidenau - Dreis-Tiefenbach** and **Dortmund's harbour railway:** goods lines, with an excursion in one year at most.
- **Brilon Stadt - Alme - Büren** and the line to the cement works at Geseke: works tracks at most.
- **Draisines:** the Schleifkottenbahn, Halver-Oberbrügge - Halver.
- **Round the north of Dortmund**, Dortmund-Nette [junction] - Dortmund-Scharnhorst has an inactive route since 30 December 2026 (Special, "Diversions"), for an RE3 on 9 December 2026.
- **Ways used only by diverted trains, on days not known:** Hamm - Lünen-Horstmar - Recklinghausen Ost, Herne - Gelsenkirchen Zoo by Crange, the curve Herne - Bochum-Riemke, Bochum-Riemke - Bochum-Langendreer by Bochum Nord, and the goods lines beside the main lines between Gelsenkirchen, Bochum and Dortmund.
- **Dortmund-Dorstfeld - Dortmund Signal-Iduna-Park:** an excursion train from Köln to Willingen may use it on 23 January 2027, between Bochum and Schwerte. No source gives its way.
- **Siegen-Weidenau - Siegen Ost**, the curve past Siegen Hauptbahnhof: diverted trains, and perhaps the Urlaubs-Express between Hamburg and Tirol on a few winter nights. No source gives its way, so it has a note alone.
- **Goods tracks that the timetable draws trains on:** round Hamm (Westf) Hbf (trains between Dortmund and Münster that pass Hamm), Bönen - Nordbögge, Dortmund-Deusen, Bochum Nord, the north side of Hagen-Kabel and at Dortmund-Dorstfeld. The timetable guesses the way there: OSM has most of them for goods trains only, or the running times are too short for it.
- **Wengern Ost - Hagen-Vorhalle:** the museum trains to Hagen ended in July 2019.
- **The curve Hamm goods yard - Welver**, past Hamm (Westf) Hbf: the timetable has no train on it. All trains between Dortmund and Soest run by Unna.
- **Light rail and people movers:** the Stadtbahn in Dortmund, the U35 from Bochum to Herne, and Dortmund's H-Bahn.
- **Park railways:** Westfalenpark in Dortmund, Maximilianpark in Hamm, Fort Fun at Bestwig and others of under 2 km.
- **Yards and works sidings** were not searched for by name.

### Left for the next parts

- **With Köln (17):** made on 28 December 2026, see below. The route from Lüdenscheid-Brügge (Westf.) now runs on from Gummersbach-Dieringhausen to Köln Frankfurter Straße.
- **With Düsseldorf (18):** made on 28 December 2026, see below. The excursions and museum lines that were left for it are there too, as routes or under "No routes for".
- **With Münster and Detmold (19):** made on 28 December 2026, see below. The open ends are all joined, the one at Gelsenkirchen Hauptbahnhof with Düsseldorf's routes.
- **Recklinghausen Ost:** the goods line from Hamm has a note as far as the junction with the line that the S9 takes to Gladbeck West.

### Open ends

None.

### To look at again

- **March 2027:** whether trains run again between Listerscheid and Finnentrop.
- **April 2027:** the dates of the Ruhrtalbahn and of the museum trams in Dortmund, and in May those of the Sauerländer Kleinbahn. Whether the Obere Ruhrtalbahn is closed again: the bridges at Meschede and Neheim-Hüsten are being replaced until 30 July, and the one at Fröndenberg from August to the end of 2027.
- **May to July 2027:** whether trains run again round Recklinghausen (closed until 14 May) and between Hagen, Unna and Hamm (closed from 14 May to 9 July), and whether they reach Olpe.
- **July to December 2027:** the closure of Duisburg - Essen - Dortmund (15 July to 15 October) and of the S-Bahn between Hagen and Düsseldorf (15 October to 10 December). The diversions may use the goods lines that have notes alone.
- **December 2027:** the date for Unna - Fröndenberg.
- **January 2028:** the days of the Museumseisenbahn Hamm, and whether excursions went on to Warstein.
- **December 2028:** the date for Bad Berleburg.

## Nordrhein-Westfalen, Köln

67 routes, 3 of them in `BE.json` and `NL.json`, entered on 28 December 2026, all approved. The line to Gummersbach is not among them: it is one route with Arnsberg's, Köln Frankfurter Straße - Lüdenscheid-Brügge (Westf.). EGTRE, the timetable, the atlas (maps 42, 46, 47, 52 and 53), museum and narrow-gauge track in OSM and the web were gone through. Lines were entered as far as Hergenrath in Belgium, Eygelshoven Markt and Bocholtz in the Netherlands, and Rheydt, Grevenbroich, Neuss, Düsseldorf-Oberbilk, Solingen and Wuppertal-Rauenthal, all outside the Regierungsbezirk.

### Where lines are split

- **Köln Hbf** is an end, as the main station of a very large node, though no line branches off there (decided on 28 December 2026). The lines from Köln-Ehrenfeld, Köln West and Köln-Nippes each run there on their own track, without a split at Köln Hansaring (decided on 28 December 2026). On the way from Köln-Ehrenfeld the S-Bahn and the trains towards Aachen pass the depot on the north, and the trains towards Köln on the south, up to 450 m apart. That is one way with one route, on the southern side. Those from the right bank meet at Köln Messe/Deutz.
- **Köln Messe/Deutz** has two levels, and all routes end where they cross. Two routes go on to Köln-Buchforst, one from each level. The one from the lower platforms, 11 and 12, is for the long-distance trains that pass Köln Hauptbahnhof.
- **Köln-Vingst [junction]** is where the line to the airport and Gummersbach leaves the one to Troisdorf. It lies on the switch where their tracks divide, 4 km from Köln Messe/Deutz and 0.2 km past the one where the goods line from Köln-Mülheim by Kalk Nord joins, so that this line ends there too (moved on 30 December 2026). The trains by the airport come back to the other line at Porz-Wahn, so the lines are split there and at Köln Frankfurter Straße.
- **Köln Steinstraße - Siegburg/Bonn** (three routes) lies on the high-speed track, which begins at Köln Steinstraße. The lines to Linz, to Au (Sieg) and by the airport end beside it on their own tracks (28 December 2026).
- **Köln-Bonntor [junction]** and **Köln-Poll [junction]** are the ends of the Südbrücke, where the ways from Köln Süd and Hürth-Kalscheuren, and to Gremberg and Kalk Nord, come together.
- **Köln-Eifeltor [junction]**, 1 km south of Köln Süd, is where the freight line to the Südbrücke leaves. It runs beside the line from Hürth-Kalscheuren for 5.1 km, at most 100 m away with a freight yard between them, so one route covers both (28 December 2026).
- **Köln-Worringen [junction]** is where the S-Bahn's way by Köln-Chorweiler leaves the line, which it joins again at Köln-Longerich.
- **S-Bahn tracks beside a line** have no routes of their own (Köln - Düren, Köln - Troisdorf, Köln - Düsseldorf). "S-Bahn" is a tag on the way by Chorweiler, and on the lines the S-Bahn has to itself, as in all of the Rhein-Ruhr area (decided on 28 December 2026).
- **Stolberg (Rheinl) Hbf - Langerwehe** is two routes, by Eschweiler Hauptbahnhof and by Eschweiler Talbahnhof (the euregiobahn).
- **Gummersbach-Dieringhausen** is no end, as nothing with trains branches off there.
- **Alsdorf-Kellersberg** is where the branch to Alsdorf-Businesspark leaves the ring Herzogenrath - Stolberg.

### Types decided

- **Special, "Diversions":** the ways round Köln Hauptbahnhof, which is closed from 8 to 19 January 2027: the curves Köln-Ehrenfeld - Köln West, Köln-Ehrenfeld - Köln-Nippes and Köln West - Köln-Nippes, and Köln Süd - Köln-Bonntor [junction] and Köln-Poll [junction] - Köln Steinstraße by Gremberg. So is Köln-Mülheim - Köln-Vingst [junction] through the yard of Kalk Nord, for the IC trains between Berlin and Koblenz (entered on 30 December 2026).
- **Regular, "Limited service", "Night trains only":** Köln-Eifeltor [junction] - Köln-Bonntor [junction] - Köln-Poll [junction] - Köln-Buchforst, for the European Sleeper Brussels - Milan. EGTRE alone names this way, and the admin trusts it (decided on 28 December 2026).
- **Heritage & tourist:** the rack railway Königswinter Drachenfelsbahn - Drachenfels ("Daily"), Schierwaldenrath - Gillrath (Selfkantbahn, "Regularly in summer"), Bocholtz - Vetschau (Miljoenenlijn, "Limited service") and Wuppertal-Rauenthal [junction] - Radevormwald-Remlingrade (Wuppertalbahn, "A few times a year").
- **Long closures** of less than a year keep their type, with the dates in their notes: Hennef Im Siegbogen - Au (Sieg) until 9 July 2027, and Euskirchen - Bonn Hauptbahnhof in February 2027.

### No routes for

- **Light rail:** the Stadtbahn of Köln and Bonn, also where it runs on former railways: lines 16 and 18 between Köln and Bonn (Köln-Bonner Eisenbahnen), line 7 to Frechen, line 1 to Bensberg and line 66 to Siegburg and Bad Honnef.
- **Oleftalbahn** Kall - Hellenthal: no trains since the flood of July 2021 destroyed it. Its track isn't in OSM's map as a railway in use, but for a siding at Schleiden.
- **Wiehltalbahn** Osberghausen - Wiehl - Waldbröl: closed since 2 March 2026, with the last museum trains in 2023. The **Wissertalbahn** to Morsbach is closed as well.
- **The museum at Dieringhausen:** its trips of 2026 ran on lines with regular trains, so they need no route.
- **Stolberg Altstadt - Breinig - Walheim:** one day of special trains to Breinig in July 2025. Regular trains are planned from 12 December 2027. The Vennbahn's museum trains beyond ended in 2001.
- **Wuppertalbahn** beyond Remlingrade: no trains yet. The association plans to go on to Dahlerau.
- **Troisdorf - Niederkassel-Lülsdorf**, a goods line: one museum trip is planned for March 2027.
- **Goods lines:** Aachen West - Montzen, Opladen - Hilden, Opladen - Köln-Mülheim by Köln-Dünnwald, which take diverted trains on days not known, the HGK's Köln-Niehl - Frechen and Brühl-Vochem - Wesseling, and the lines of the Chempark.
- **Curves and links between lines** have notes of their own: a second curve Köln West - Köln Hansaring, the links at Köln-Mülheim, Köln-Poll, Köln-Müngersdorf, Hürth-Kalscheuren, Düren and Troisdorf, and those of the goods lines at Brühl-Vochem, Wesseling, Köln-Godorf and Stolberg.
- **The eastern curve at Horrem**, which the trains between Bedburg (Erft) and Köln take: both curves have platforms at the station, so the line from Grevenbroich has one route, by the western curve.
- **RWE's coal lines** (Nord-Süd-Bahn and Hambachbahn), and the test centre at Wegberg-Wildenrath.
- **Dalheim - Roermond** (Eiserner Rhein) and **Bonn-Beuel - Hangelar:** no trains.
- **Park and field railways:** the Rheinpark in Köln, and the open air museum at Lindlar (600 mm gauge, under 1 km).
- **Yards and works sidings** were not searched for by name.

### Left for the next parts

- **With Düsseldorf (18):** made on 28 December 2026, see below. The route from Köln-Worringen [junction] now runs on past Neuss Süd to Neuss Hauptbahnhof.
- **With Belgium:** made on 29 December 2026, see `BELGIUM.md`. The goods line to Montzen has a note.
- **With the Netherlands:** made on 29 December 2026, see `NETHERLANDS.md`.

### Open ends

None left.

### To look at again

- **February 2027:** whether more diversions round Köln Hauptbahnhof are planned. If not, the five Special routes become inactive.
- **March 2027:** whether trains are back between Euskirchen and Bonn, and whether the museum trip to Niederkassel ran.
- **Spring 2027:** the running days of the Wuppertalbahn, whose trains start at Wuppertal-Oehde until January 2029.
- **July 2027:** whether trains are back between Hennef and Au (Sieg).
- **December 2027:** whether trains run to Breinig.
- **January 2029:** whether the Wuppertalbahn runs to Wuppertal-Oberbarmen again.

## Nordrhein-Westfalen, Düsseldorf

70 routes, 2 of them inactive, 2 of them in `NL.json`, entered on 28 December 2026, approved the same day. EGTRE, the timetable, the atlas (maps 37, 42, 46, 47, 52 and 53), museum and narrow-gauge track in OSM and the web were gone through. Lines were entered as far as Venlo and Zevenaar in the Netherlands, and Bocholt, Bottrop and Gelsenkirchen, all outside the Regierungsbezirk.

### Where lines are split

- **Oberhausen Hbf:** the lines from Duisburg-Ruhrort, Oberhausen West [junction] and Voerde-Emmelsum [junction] end on tracks of their own, with no way across to the others without reversing. The line to Bottrop starts beside the one from Wesel, as on one track they would share 300 m.
- **Main stations:** Düsseldorf, Duisburg, Essen, Oberhausen and Krefeld are ends, as lines part there. Wuppertal Hauptbahnhof and Mülheim (Ruhr) Hauptbahnhof are none, as they are not major enough (decided on 28 December 2026).
- **Düsseldorf-Derendorf** is where the S6 to Essen by Ratingen leaves the line to Duisburg. It is an S-Bahn station, 0.8 km from the point where the tracks part, so the line Düsseldorf Hauptbahnhof - Duisburg is split there and at Düsseldorf-Unterrath, where the branch to the airport terminal leaves.
- **Köln - Duisburg** lies on the fast tracks, which OSM has as high-speed, from north of Köln-Mülheim to south of Duisburg (decided on 28 December 2026). No switch joins them to the S-Bahn's at Düsseldorf-Derendorf and Düsseldorf-Unterrath, so the S6 to Essen and the branch to the airport terminal end beside them, 6 and 17 m away. The line to Solingen starts on its own track at Düsseldorf-Oberbilk, 5 m away, as it would share 1.2 km of track with the one to Köln otherwise. At Düsseldorf Hauptbahnhof the line from Neuss meets the one to Düsseldorf-Gerresheim, on tracks of their own.
- **Duisburg and Oberhausen** are joined by two ways: straight, and by Mülheim-Styrum, where the ways from Duisburg and Oberhausen to Essen come together.
- **Wuppertal-Dornap [junction]** is where the S28 to Mettmann leaves the line Wuppertal-Vohwinkel - Essen-Steele.
- **Wuppertal-Rauenthal [junction]** splits Wuppertal-Oberbarmen - Remscheid for the Wuppertalbahn. **Remscheid-Lüttringhausen** splits it again, as the trains from Remscheid end there from 9 January 2027 to 5 January 2029.
- **Neuss-Weißenberg [junction]** is where the ways from Krefeld to Neuss Hauptbahnhof and to Neuss Am Kaiser part. All trains to and from Köln now end at Neuss Hauptbahnhof: Köln's route from Köln-Worringen [junction] was moved there from Neuss Süd, by the long curve of the S11. The straight way of the RE6 and RE7 between the two stations has a note, and the route's own note names it (left so on 28 December 2026).
- **Rheinhausen, Duisburg-Hochfeld Süd and Duisburg-Hochfeld [junction]:** the first is where the lines from Moers and Krefeld meet. The other two split Rheinhausen - Duisburg for the excursion trains alone.
- **Moers-Meerbeck [junction]** splits Xanten - Rheinhausen, also for the excursion trains alone: the way over the Haus-Knipp-Brücke leaves there.
- **Oberhausen West [junction]** is where the goods lines from Moers-Meerbeck and Duisburg-Hochfeld come together, before Oberhausen Hauptbahnhof.
- **Wesel** splits the museum line Wesel Rheinpromenade - Wesel Hohe Mark, whose trains run on through the station, as three other lines end there.
- **Essen-Kupferdreh** splits Wuppertal-Dornap [junction] - Essen-Steele for the Hespertalbahn, though its station is 0.3 km from that of the S-Bahn, on a track of its own (decided on 28 December 2026).
- **Kaldenkirchen and Emmerich** split the lines to the Netherlands, after the rule on borders.
- **Essen-Huttrop [junction]**, 2.8 km east of Essen Hauptbahnhof, is where the lines to Bochum and Essen-Steele part. One route covers both from the station (decided on 28 December 2026).

### Types decided

- **Special, "Excursions":** the goods lines that the Montan-Express took in 2025 and 2026: Duisburg-Hochfeld Süd - Duisburg-Hochfeld [junction] - Oberhausen West [junction] - Oberhausen Hauptbahnhof, Moers-Meerbeck [junction] - Oberhausen West [junction], Duisburg-Hochfeld [junction] - Mülheim-Speldorf Hafen [junction] and Duisburg-Hochfeld [junction] - Wülfrath-Flandersbach [junction] (Ratinger Weststrecke and Angertalbahn). The Walsumbahn, Voerde-Emmelsum [junction] - Oberhausen Hauptbahnhof, had the RIM's trips.
- **Heritage & tourist:** Haus Scheppen - Essen-Kupferdreh (Hespertalbahn, "Regularly in summer"), Wesel Rheinpromenade - Wesel - Wesel Hohe Mark (Historischer Schienenverkehr Wesel, "A few times a year") and St. Tönis - Hülser Berg (Schluff).
- **Inactive:** the Schluff, whose operation ended on 13 December 2026. The city hopes for a return in 2027.
- **Long closures with buses** keep their type, with the dates in their notes: Wuppertal-Oberbarmen - Remscheid-Lüttringhausen (9 January 2027 to 5 January 2029), the S6 between Düsseldorf and Essen and the lines round Neuss, Krefeld and Moers (5 February to 14 May 2027), and Oberhausen and Essen - Gelsenkirchen (until 22 January 2027).

### No routes for

- **Schwebebahn** in Wuppertal and the airport's **SkyTrain** in Düsseldorf, as for all metros.
- **Light rail and trams:** Düsseldorf with the lines to Neuss, Ratingen, Meerbusch, Krefeld and Duisburg, and those of Duisburg, Essen, Mülheim (Ruhr) and Krefeld. OSM has most of the Stadtbahn as light rail, so it has notes, one per place.
- **Past Mönchengladbach Hauptbahnhof**, Viersen-Helenabrunn [junction] - Rheydt [junction] has an inactive route since 30 December 2026 (Special, "Diversions"), for the RE4 trains of 8 to 11 December 2026. Rheydt [junction] is 0.9 km further south-west since 31 December 2026, on the switch where the lines from Lindern and Dalheim join, with one route from there to Rheydt Hauptbahnhof for both, though the trains from Dalheim have a track of their own beside it (the admin). The inactive route ends 9 m beside the switch, on the next track, as no track leads to the switch from the north-west (the admin).
- **Goods lines that take only diverted trains, on days not known:** the Ruhr's northern line Oberhausen-Osterfeld Süd - Bottrop Süd - Gelsenkirchen-Schalke with its curves, Düsseldorf-Rath - Düsseldorf-Eller, Opladen - Hilden, the line past Düsseldorf Hauptbahnhof to the east, Meerbusch-Osterath - Neuss Süd, the lines past Krefeld-Oppum and Mönchengladbach, and Oberhausen West - Essen-Dellwig Ost.
- **Duisburg - Wuppertal without a stop** (ICE 24 on 22 and 23 January 2027) is an error in the timetable: the train would then need 23 minutes from Wuppertal to Dortmund. So it proves no diversion by Düsseldorf-Rath.
- **Rheinkamp - Kamp-Lintfort Süd:** weekend trains in the summer of 2020 alone. Regular trains are planned for 2028.
- **Duisburg-Wedau - Duisburg-Entenfang:** no trains since December 2019.
- **Moers - Neukirchen-Vluyn** and **Moers - Orsoy - Rheinberg (Rheinland)**, goods lines of the NIAG.
- **The Montan-Express's trip to the port of Duisburg-Hochfeld** (6 June 2026), and **the trip from Hamm to the Landschaftspark** over thyssenkrupp's works railway (11 October 2026): one year only.
- **Other excursions over lines with regular trains:** OnWheels' railbuses from Dorsten to Ruhrort and to Hattingen, in 2026.
- **Draisines:** Kleve - Kranenburg - Groesbeek, Wuppertal-Loh and the Wuppertrail at Beyenburg.
- **Bergische Museumsbahnen** at Wuppertal-Kohlfurth, a museum tramway.
- **Park and field railways:** the Grugabahn in Essen, a loop in the Grugapark, Rommerskirchen-Oekoven, Schermbeck-Gahlen, and the monorails at Kalkar and Brüggen.
- **RWE's coal line** (Nord-Süd-Bahn), the works railways of thyssenkrupp and Krupp Mannesmann, and the ports.
- **Yards and works sidings** were not searched for by name.

### Left for the next parts

- **With Münster and Detmold (19):** made on 28 December 2026, see below. The ends at Bottrop Hauptbahnhof are joined, and the track from Bocholt to Mussum has a note.
- **With the Netherlands:** made on 29 December 2026, see `NETHERLANDS.md`.

### Open ends

None left.

### To look at again

- **January 2027:** whether trains run again between Oberhausen or Essen and Gelsenkirchen (closed until 22 January).
- **Spring 2027:** the running days of the Hespertalbahn, and whether the Schluff comes back.
- **May 2027:** whether trains run again on the S6, and between Neuss, Krefeld, Moers and Xanten (closed until 14 May). The electric trains of the S28 are due in June.
- **March, September and December 2027:** Emmerich - Oberhausen is closed on some days (16 to 30 March, 5 to 9 September and 4 to 6 December).
- **July to December 2027:** the closure of Duisburg - Essen - Dortmund (15 July to 15 October) and of the S-Bahn between Hagen and Düsseldorf (15 October to 10 December). The diversions may use the goods lines that have notes alone.
- **December 2027:** which goods lines had excursions in 2027, and the days of the trains at Wesel in 2028.
- **2028:** whether trains run to Kamp-Lintfort.
- **January 2029:** whether trains run again between Wuppertal-Oberbarmen and Remscheid-Lüttringhausen.

## Nordrhein-Westfalen, Münster and Detmold

72 routes, 1 of them in `NL.json`, entered on 28 December 2026, approved the same day. EGTRE, the timetable, the atlas (maps 37, 46, 47 and 48), museum and narrow-gauge track in OSM and the web were gone through. Lines were entered as far as Glanerbrug in the Netherlands, and Salzbergen, Hesepe, Osnabrück, Bohmte, Nienburg (Weser), Haste, Hameln, Kreiensen and Vernawahlshausen. With this part Nordrhein-Westfalen is whole: a check of all its track found nothing but yards, works tracks and the line Osnabrück - Bremen without a route or a note.

### Where lines are split

- **Münster (Westf) Hauptbahnhof** is an end. **Münster Zentrum Nord**, 3 km further on, splits the lines to Rheine and Gronau, which part there.
- **Dülmen:** the lines cross on two levels, and all routes end at the crossing point.
- **Osnabrück Hauptbahnhof** has two levels, and the routes end where the lines cross. **Osnabrück-Hörne [junction]**, 4.5 km southwest, is where the lines to Hasbergen and Bielefeld-Brackwede part. One route covers both from there to the station (decided on 28 December 2026). [South junction] and [north junction] at **Osnabrück-Eversburg** are where the lines to Rheine and to Mettingen leave the one to Hesepe. The one from [south junction] ends at **Osnabrück Altstadt** since Niedersachsen, west, for a curve that starts there. **Osnabrück-Fledder [junction]** is where the curve from the line to Bremen joins the one to Bünde.
- **Gelsenkirchen Buer-Nord, Marl Lippe [junction] and Gladbeck West** are where the lines of the S9 and RE42 part.
- **The triangle at Löhne** has its corners at Löhne, Kirchlengern and Hiddenhausen-Schweicheln, a station right beside the point where the tracks part.
- **Langeland [junction] and Himmighausen [junction]** are where the lines to Höxter-Ottbergen and Lage leave Altenbeken - Hameln.
- **For an excursion or museum line alone** six lines are split: at Dorsten, Osnabrück-Eversburg [north junction], Lengerich, Gütersloh Hauptbahnhof, Hövelhof and Bad Holzhausen (splits for museum lines are right, confirmed on 28 December 2026).
- **Münster-Geist [junction]**, 2.8 km south of Münster (Westf) Hauptbahnhof, is where the lines from Lünen, Dülmen and Coesfeld come together, and **Münster-Mecklenbeck** is where the last two do. One route covers all the tracks on each stretch (decided on 28 December 2026). The line from Hamm crosses there and runs beside them for 2.6 km only, so it goes on to the station.

### Types decided

- **Heritage & tourist:** Hille - Minden-Oberstadt (Museumseisenbahn Minden, "Regularly in summer"), Bohmte Ost - Bad Holzhausen (Wittlager Kreisbahn), Rahden Museumsbahn - Lavelsloh-Diepenau, Extertal-Bösingfeld - Barntrup (Landeseisenbahn Lippe) and Lengerich-Hohne - Bad Laer (Teuto-Express), each "A few times a year".
- **Special, "Excursions", "Once a year":** Dorsten - Dorsten Hafen, Ibbenbüren Aasee - Brochterbeck - Dörenthe Kanalhafen, Gütersloh Nord - Hövelhof (TWE), Mettingen - Osnabrück-Eversburg [north junction] and Ennigerloh - Beckum-Neubeckum (WLE).
- **Beckum-Neubeckum - Lippstadt**, made with Arnsberg, got the tag "Once a year" as well: trains ran as far as Wadersloh every December from 2022 to 2026.
- **Long closures** of less than a year keep their type, with the dates in their notes: the lines between Gelsenkirchen, Recklinghausen and Münster from 5 February to 14 May 2027, Telgte - Münster from 19 March to 15 October, Rheine - Osnabrück from 9 July to 15 October, and Münster - Rheine and Münster - Gronau from 15 October to 10 December.

### No routes for

- **WLE, Münster - Sendenhorst - Beckum-Neubeckum:** the last excursion ran in December 2024. Regular trains are to come back between Münster and Sendenhorst, from 2028 at the earliest.
- **TWE, Bad Laer - Versmold - Harsewinkel - Gütersloh Nord:** the last excursions between Versmold and Gütersloh ran in September 2023, and those of 2026 were cancelled. One is planned for 4 September 2027. Regular trains between Harsewinkel, Gütersloh and Verl are planned from the end of 2029. **Brochterbeck - Tecklenburg - Lengerich** waits for the same trips.
- **Rheine - Recke - Mettingen** (Tecklenburger Nordbahn) and **Rheine - Spelle:** goods lines. The atlas shows heritage trains as far as Recke, but they end at Mettingen.
- **Barntrup - Dörentrup - Lemgo-Lüttfeld** (Begatalbahn): no museum trains since October 2022.
- **Minden-Oberstadt - Minden** and **Minden - Nammen - Kleinenbremen:** no museum trains in 2026.
- **Lavelsloh-Diepenau - Uchte:** closed. The section to Bohnhorst is to reopen soon.
- **Alme - Büren** (Almetalbahn): museum trains until 2014.
- **Bocholt - Mussum:** the track to the industrial park in the west, being repaired for goods trains. The association there (VEFS) runs no trains.
- **Draisines:** Rinteln - Extertal-Bösingfeld, Rahden - Ströhen and St. Arnold.
- **Ways used only by diverted trains, on days not known:** the goods lines round Münster, the curve at Altenbeken, Recklinghausen Süd - Recklinghausen Ost, the curve Gelsenkirchen-Bismarck - Bottrop Süd, and the goods tracks beside the line Hamm - Minden, which have notes where they are over 30 m from the route.
- **OnWheels' trip from Hamm** over the goods line to Recklinghausen Ost, on 18 July 2026: cancelled.
- **Museum railways of under 1 km:** the Dampfkleinbahn Mühlenstroth at Gütersloh (a circle of 0.7 km, with public running days), and tracks at Enger, Metelen and Bocholt.
- **Park and field railways:** Feldhausen, Schloß Holte-Stukenbrock, Dülmen, and the Uhlenhooker Feldbahn at Rheine.
- **Light rail:** Bielefeld's Stadtbahn, and Gelsenkirchen-Horst.
- **Yards and works sidings** were not searched for by name.

### Left for the next parts

- **With Niedersachsen, west (20):** made on 28 December 2026, see below. All its open ends are joined, and Osnabrück - Bremen is a line of that part, its corner of Nordrhein-Westfalen included.
- **With Niedersachsen, east (21):** made on 28 December 2026, see below. Its ends were taken out of the table.
- **With the Netherlands:** made on 29 December 2026, see `NETHERLANDS.md`.

### Open ends

None left.

### To look at again

- **January 2027 and 2028:** the calendars of the museum railways and of the excursions.
- **May 2027:** whether trains run again between Gelsenkirchen, Recklinghausen and Münster (closed until 14 May), and whether the railbuses from Rahden run on to Bohnhorst.
- **July 2027:** Bielefeld - Löhne is closed from 2 to 9 July.
- **September 2027:** whether the TWE's excursion ran. If it did, look at Bad Laer - Versmold - Gütersloh Nord again.
- **October 2027:** whether trains run again between Telgte and Münster, and between Rheine and Osnabrück (closed until 15 October).
- **December 2027:** the same for Münster - Rheine and Münster - Gronau (closed until 10 December).
- **December 2027:** whether the railbus ran to Dorsten harbour, and the trains to Verl and Wadersloh. The date for Münster - Sendenhorst.
- **End of 2029:** Harsewinkel - Gütersloh - Verl.

## Niedersachsen, west, with Bremen

91 routes, 3 of them in `NL.json`, entered on 28 December 2026, approved the same day. EGTRE, the timetable, the atlas (maps 42, 43, 47 and 48), museum and narrow-gauge track in OSM and the web were gone through. Lines were entered as far as Oldenzaal, Coevorden and Bad Nieuweschans in the Netherlands, and Hamburg-Heimfeld, Buchholz (Nordheide), Soltau (Han), Wunstorf, Weetzen and Elze (Hannover).

### Where lines are split

- **Osnabrück:** the curve from the line to Rheine to the line to Bremen leaves at **Osnabrück Altstadt**, and joins at **Osnabrück-Schinkel [junction]**, where the curve from Fledder joins as well. The two curves leave the main line on opposite sides, 100 m apart, so the junction lies halfway, with each curve ending 16 m beside the main line, straight across. So the route from Osnabrück-Eversburg [south junction], made with Münster and Detmold, now ends at Osnabrück Altstadt, and Osnabrück Altstadt - Osnabrück Hauptbahnhof is a route of its own.
- **Bremen:** all lines end at Bremen Hauptbahnhof. **Dreye [junction]** and **Sagehorn [junction]** are the ends of the line that avoids it. **Bremen-Burg** is where the line to Bremen-Vegesack parts. The passenger trains run on the tracks east of the goods yard, and the goods tracks have notes. **Bremen-Vahr [junction]**, 3 km from Bremen Hauptbahnhof, is where the lines to Dreye [junction] and Langwedel part, with one route for both from the station.
- **Hude, Delmenhorst, Sande, Bremerhaven-Wulsdorf, Buxtehude, Verden (Aller) and Langwedel** are the stations where lines part. **Ihrhove [junction]** is where the line to the Netherlands leaves.
- **Meppen - Salzbergen** has no split at Lingen, as no line leaves there.
- **Hesepe:** the lines to Oldenburg and to Delmenhorst start at the station, 0.6 km before they part.
- **Hamburg-Heimfeld [junction]** is where the S-Bahn leaves the long-distance line. **Weetzen** and **Wunstorf** are the ends of the lines from Haste, Hameln and Nienburg.
- **For a museum or excursion line alone** these are splits: Hasbergen (to Georgsmarienhütte), Bohmte (to Bad Holzhausen), Diepholz (to Sulingen), Syke, Eystrup, Westerstede-Ocholt, Norden, Meppen, Osterholz-Scharmbeck, Bremervörde and Hesedorf (splits for museum lines are right, confirmed on 28 December 2026). The route from Lengerich, made with Münster and Detmold, now ends at Hasbergen.

### Types decided

- **Regular:** the island railways of Borkum, Langeoog and Wangerooge, which the ferries' passengers take. Dreye [junction] - Sagehorn [junction] is Regular too, for a train or two a day between Hamburg and the Ruhr that pass Bremen Hauptbahnhof by.
- **Heritage & tourist:** the Moorexpress between Osterholz-Scharmbeck and Stade, the museum lines, and seven bog railways: Haus im Moor, Freistatt, Ströhen, Uchter Moor, Tister Bauernmoor, Ahlenmoor and Kehdinger Moor.
- **Special, "Diversions":** Osnabrück Altstadt - Osnabrück-Schinkel [junction], for trains between Amsterdam and Berlin on known dates of 2027.
- **Special, "Excursions", "Once a year":** Hasbergen - Georgsmarienhütte and Diepholz - Sulingen.
- **Long closures:** the works between Bremen and Bremerhaven from 17 September to 10 December 2027, which are in the "Recheck:" lines of the routes there. Osnabrück - Bielefeld-Brackwede has buses between Wellendorf and Osnabrück from 2 January to 14 May 2027.

### No routes for

- **Bremerhaven-Speckenbüttel - Bad Bederkesa:** no museum trains since September 2023, expected back in summer 2028.
- **Rinteln - Stadthagen West:** museum trains until April 2024, none planned.
- **Bremen-Kirchhuchting - Leeste:** being rebuilt for the tram. The museum trains to Thedinghausen (Pingelheini) start at Leeste until then.
- **Neddenaverbergen - Stemmen:** no museum trains since the track was damaged in 2023.
- **Cloppenburg - Garrel, Bersenbrück - Ankum, Lathen - Werlte, Emmerthal - Bodenwerder and Löningen - Essen (Oldenburg):** goods lines where excursions or museum trains ran in earlier years, or turn back before.
- **Abelitz - Aurich, Zeven Süd - Tostedt, Rotenburg (Wümme) - Bremervörde, Sulingen - Barenburg, Nordenham - Blexen, Bohmte - Schwegermoor and Bad Bentheim - Ochtrup-Brechte:** goods lines.
- **Sulingen - Ströhen, Nienburg (Weser) - Liebenau and Uchte - Rahden:** closed.
- **Draisines:** Wilstedt - Zeven Süd and Westerstede-Ocholt - Westerstede.
- **The horse railway of Spiekeroog** has a note alone, like the draisines (decided on 28 December 2026).
- **Curves with only goods or diverted trains, on days not known:** Osnabrück (Stahlwerk and Münster curves), Bremen, Oldenburg and Cuxhaven, each with a note.
- **The branch Wangerooge - Westen:** goods trains, and trains for groups on request.
- **Seelter Foonkieker** at Ramsloh: only for groups by appointment.
- **Rides inside a museum or of about 1 km:** the Emsland Moormuseum (a circle of 2.2 km), the Feldbahn Grauerort at Stade (1.2 km), Barnstorf, the Torfwerk Hahnenmoor at Herzlake, Wiesmoor and Bad Laer.
- **Yards, ports, works tracks and peat railways** have notes by place, and were not searched for by name.

### Left for the next parts

- **With Niedersachsen, east (21):** made on 28 December 2026, see below, with both lines from Buchholz (Nordheide). Its ends were taken out of the table.
- **With Schleswig-Holstein and Hamburg (22):** made on 28 December 2026, see below. Hamburg-Heimfeld [junction] was taken out of the table.
- **With the Netherlands:** made on 29 December 2026, see `NETHERLANDS.md`.

### Open ends

None left.

### To look at again

- **March to June 2027:** the running days of the museum and bog railways, which weren't out for most of them. Whether trains run between Norden and Dornum on Sundays again, from Meppen, and to Thedinghausen.
- **May 2027:** whether the long-distance trains past Bremen Hauptbahnhof are back after the works between Gelsenkirchen and Münster, and the trains between Wellendorf and Osnabrück (closed until 14 May).
- **July 2027:** whether trains still use the curve at Osnabrück Altstadt.
- **August 2027:** whether trains run from Diepholz to Sulingen for the Reload Festival.
- **June 2027:** the timetable of Bremen's S-Bahn (RS1, RS2 and RS6) for the second half of the year, not out yet because of the works.
- **September to December 2027:** how the trains run during the works between Bremen and Bremerhaven.
- **October 2027:** whether trains run again between Rheine and Osnabrück.
- **2028:** the tram works at Leeste, and the museum trains to Bad Bederkesa. Regular trains between Bremervörde and Stade are planned for the end of the year.

## Niedersachsen, east

91 routes, 2 of them inactive, entered on 28 December 2026, approved the same day. EGTRE, the timetable, the atlas (maps 43, 44, 48 and 49), museum and narrow-gauge track in OSM and the web were gone through. Lines were entered as far as Hamburg-Harburg and Büchen, both outside Niedersachsen. With this part Niedersachsen is complete.

### Where lines are split

- **Hannover:** all lines through the main station end at Hannover Hauptbahnhof. **Langenhagen Pferdemarkt** is where the lines to the airport, Soltau and Celle part, and **Hannover Bismarckstraße** those to Weetzen and Göttingen. **Hannover-Hainholz [junction]**, 4 km from the main station, is where the lines from Wunstorf and Langenhagen come together, with one route for both from there. The S-Bahn has no route of its own here, as it runs beside the other lines all the way.
- **Hannover - Göttingen:** the fast line and the regular one share one route from Hannover Bismarckstraße to **Rethen (Leine)** and from **Nörten-Hardenberg** to Göttingen. **Göttingen-Weende [junction]**, 3 km from Göttingen, is where the line from Vernawahlshausen comes in beside them. **Sorsum [junction]** is where the fast line's curve to Hildesheim leaves, which joins at **Emmerke [east junction]**. **Emmerke [west junction]** is where the lines from Barnten and Nordstemmen come together. Beside these, Barnten, Nordstemmen, Elze (Hannover), Kreiensen, Einbeck-Salzderhelden and Northeim (Hannover) are splits.
- **Lehrte:** **[west junction]** is where the S-Bahn to Celle leaves on its curve past the station, and **[north junction]** where it meets the line from the station.
- **Braunschweig:** **Groß Gleidingen [junction]**, where the lines from Lehrte and Hildesheim meet, **Braunschweig-Leiferde [junction]**, **Wolfenbüttel [junction]**, **Salzgitter-Immendorf [junction]** and Weddel (Braunschweig).
- **Harz:** **Neuekrug-Hahausen [junction]** is where the lines from Seesen to Goslar and to Salzgitter-Ringelheim part. Oker, Vienenburg and Goslar are the others.
- **Gifhorn** splits both Lehrte - Fallersleben and Braunschweig - Wieren, which stop there side by side, though no train goes from one to the other (decided on 28 December 2026).
- **Uelzen:** the regional trains to Wieren take the western curve and the long-distance ones the eastern, 0.6 km long, which has a note. **Wieren** is where the lines to Braunschweig and Stendal part. For it the approved route Uelzen - Stendal Hbf, of Sachsen-Anhalt, was split and is Wieren - Stendal Hbf now.
- **Lüneburg:** the lines to Büchen and Dannenberg Ost leave there. The western station, where the trains to Dannenberg start, is within Lüneburg, and its link to the main line has a note.
- **Maschen and Buchholz (Nordheide)** are the ends of the line by Jesteburg.
- **For a museum or excursion line alone** these are splits: Derneburg (Han), Salzgitter-Bad, Wendessen [junction] and Winsen (Luhe) (splits for museum lines are right, confirmed on 28 December 2026).

### Types decided

- **Regular, "Weekends":** Buchholz (Nordheide) - Maschen by Jesteburg, which the trains from Hamburg to Soltau take on Saturdays and Sundays, one way only.
- **Regular, long closures:** Lehrte - Fallersleben (5 February to 9 July 2027) and Lüneburg - Büchen (5 February to 14 May 2027) have buses in that time.
- **The works between Lehrte and Berlin** send the long-distance trains by Braunschweig and Magdeburg until 11 December 2027. The notes of the routes from Lehrte to Weddel say so.
- **Heritage & tourist:** Lüneburg - Bleckede, Wendessen [junction] - Wittmar, Salzgitter-Bad - Klein Mahner, the narrow-gauge Böhmetalbahn (Altenboitzen - Vorwalsrode), the bog railway Großes Moor - Westerbeck and the mining railway Ottiliae-Schacht - Clausthal-Zellerfeld.
- **Inactive:** Bornum (Harz) - Derneburg (Han) (Nettetalbahn), whose museum trains are cancelled because of works, with no date for their return.
- **Special, "Excursions":** Winsen (Luhe) - Niedermarschacht, Toppenstedt - Winsen (Luhe) and Soltau (Han) - Lüneburg, goods lines on which the Heide-Express runs. The last one is inactive, as no train runs in 2027 because of works. Its regular trains are due in December 2028 (decided on 28 December 2026).

### No routes for

- **The goods line round Hannover** by Hannover-Linden, with its curves. Its east side has a route since 30 December 2026, Hannover-Waldheim [junction] - Lehrte [west junction] (Special, "Diversions"), for ICE 273 on three nights of 2027.
- **Links for goods trains:** the goods tracks at Maschen, and the links at Northeim, Göttingen, Hildesheim and Braunschweig: diverted trains only, with no known dates to come.
- **Goods lines where museum trains ran in earlier years:** Celle - Hankensbüttel - Wittingen, Celle - Bergen - Soltau, Beckedorf - Munster, Toppenstedt - Hützel, Walsrode - Bomlitz, Klein Mahner - Börßum and Dannenberg - Lüchow.
- **Goods lines and works railways:** those of the Verkehrsbetriebe Peine-Salzgitter, Helmstedt - Weferlingen, Helmstedt - Buschhaus, Wunstorf - Bokeloh and Braunschweig - Harvesse.
- **Almetalbahn (Almstedt-Segeste):** museum track of 0.8 km.
- **Hannoversches Straßenbahn-Museum** at Wehmingen: a tram line within the museum, open on Sundays from April to October.
- **Innerstetalbahn, Siebertalbahn and Gartetalbahn:** closed, the track gone but for short pieces.
- **Draisines:** Bleckede - Alt Garge, Uelzen - Dannenberg, Wittingen and Neuenkirchen.
- **Rides inside a mine or a park:** Rammelsberg, Lautenthal, Barsinghausen, the Heide-Park and the Serengeti-Park.
- **Hannover's and Braunschweig's light rail and trams.**
- **Yards, ports and works sidings** have notes by place, and were not searched for by name.

### Left for the next parts

- **With Schleswig-Holstein and Hamburg (22):** made on 28 December 2026, see below. The ends of the lines from Maschen and Buchholz (Nordheide) at Hamburg-Harburg were moved to where the S-Bahn crosses below the main line. Works in Hamburg make some regional trains from Lüneburg and Buchholz terminate there.

### Open ends

None.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **April 2027:** whether the fast trains between Göttingen and Braunschweig are back on the curve by Hildesheim. The timetable has none from 5 March to its end, and no reason was found.
- **December 2027:** how the trains run by Braunschweig, Stendal and Wolfsburg once the works end. The RE30 and RE50 are to run only as far as Fallersleben from 16 October to 11 December.
- **December 2028:** the regular trains between Soltau and Lüneburg.
- **2029 to 2031:** the renewals of Hannover - Hamburg (2029), Uelzen - Stendal (2030) and Lehrte - Groß Gleidingen (2031), and the new curve between Salzgitter-Bad and Hohenrode (2029).

## Schleswig-Holstein and Hamburg

76 routes, 1 of them with incomplete track, 2 in `DK.json`, entered on 28 December 2026, approved the same day. EGTRE, the timetable, the atlas (maps 42 to 45), museum and narrow-gauge track in OSM and the web were gone through. Lines were entered as far as Padborg and Tønder in Denmark. With this part all of Germany is entered.

### Where lines are split

- **Hamburg-Harburg:** the S-Bahn runs in a tunnel across below the main line, so all routes end where they cross. **Hamburg-Heimfeld [junction]** and **Hamburg-Harburg [junction]** are where the S-Bahn leaves the main line and joins it again.
- **Hamburg:** **Elbbrücken** is where the S-Bahn parts for Hammerbrook and the diverted trains for **Tiefstack**, and **Hasselbrook** where the S-Bahn leaves for Ohlsdorf. In the west, the triangle of **Holstenstraße**, **Diebsteich** and **Hamburg-Altona** has a route on each side. **Eidelstedt** is where the line to Ulzburg Süd leaves, and where the S-Bahn's line by Langenfelde begins: it parts at Stellingen, 1 km on, but a route of 1 km between the two is not worth having. For the same reason the lines to Hasselbrook and Tiefstack both start at Hamburg Hauptbahnhof, not at Berliner Tor, 1.4 km on (decided on 28 December 2026).
- **S-Bahn routes of its own:** Heimfeld - Harburg - [junction], Hammerbrook, Ohlsdorf with its branches, the tunnel by Jungfernstieg, Langenfelde, and Wedel - Blankenese - Hamburg-Altona, split at Blankenese as the trains reverse there. Elsewhere it shares the route of the other trains.
- **Husum [junction]** is where the line to Bad St. Peter-Ording leaves, 4 km south of Husum. **Tönning** splits it, as the trains reverse there.
- **Heide (Holstein):** the line to Büsum runs beside the one to Husum for 3.2 km on a track of its own, passes below it and meets it only at the edge of the station. It ends there without a [junction], as lines are few here.
- **Osterrönfeld [junction]** is where the lines from Kiel and Neumünster to Rendsburg come together. Rendsburg is no split, and neither is Niebüll - Tønder split anywhere but at the border, at Süderlügum.
- **Kiel:** **Kiel-Hassee CITTI-Park** is where the lines to Rendsburg and Eckernförde part, and **Kiel-Gaarden [junction]** those to Bad Schwartau and Probsteierhagen.
- **Flensburg:** the lines from Schleswig, Flensburg and Padborg form a triangle: **Flensburg-Weiche [junction]** in the south, **Flensburg-Friedensweg [junction]** in the north, and Flensburg.
- **Schlei:** the bridge at Lindaunis is being replaced, so the line Flensburg - Kiel has a gap of 0.3 km, between **Boren-Lindaunis Schleibrücke Nord** and **Rieseby Schleibrücke Süd**.
- **Lübeck:** **Bad Schwartau [junction]** is where the line to Lübeck-Travemünde Strand leaves, and Bad Schwartau where those to Kiel and Neustadt (Holstein) part. **Lübeck-Genin [junction]**, 3 km from Lübeck Hbf, is where the lines from Bad Oldesloe, Büchen and Bad Kleinen come together, with one route for all three from there. For it the approved route Lübeck Hbf - Bad Kleinen, of Mecklenburg-Vorpommern, was shortened.
- **Weddinghusen [junction]**, 2.7 km from Heide (Holstein), is where the lines from Husum and Büsum come together, with one route for both from there.
- **Neumünster Süd, Ulzburg Süd, Henstedt-Ulzburg, Elmshorn, Bad Oldesloe and Jübek** are the other stations where lines part.
- **Niebüll neg** is the end of the line from Dagebüll Mole. Niebüll neg - Niebüll is a route of its own of 0.8 km, on which a few trains reverse.
- **For a museum line alone:** Süderbrarup, to Kappeln.

### Types decided

- **Regular, for a diversion:** Elbbrücken - Tiefstack, for long-distance trains that pass Hamburg Hauptbahnhof by until 15 October 2027.
- **Regular, with buses for a time in 2027:** Büchen - Lübeck, the lines round Henstedt-Ulzburg (30 March to 30 August), Kiel - Plön (26 July to 11 December), Flensburg - Kiel by Eckernförde (19 February to 30 November), and Flensburg - Flensburg-Friedensweg [junction] with the trains to Padborg (all year). The dates are in the notes and under "Recheck:".
- **Heritage & tourist:** Süderbrarup - Kappeln, Lütjenburg - Flehm (reopened in July 2026), Hamburg-Bergedorf Süd - Krümmel, and the bog railway Himmelmoor - Torfwerk Himmelmoor.
- **Under repair, with incomplete track:** Schönberg (Holst) - Schönberger Strand, whose museum trains stopped in November 2026 for works. OSM has the track as under construction. Regular trains from Kiel are due in December 2027, and the line becomes one route with Kiel-Gaarden [junction] - Probsteierhagen then.

### No routes for

- **Neustadt (Holstein) - Puttgarden:** closed since August 2022, the track gone. A new line to the tunnel to Denmark opens in 2032 at the earliest.
- **The goods line round Hamburg** by Lokstedt, Barmbek and Horn, with its curves, the goods tracks beside the main lines at Eidelstedt, Harburg, Wilhelmsburg and Rothenburgsort, and the curves at Kiel: goods trains, and diverted ones on days not known.
- **Hamburg's port railway:** one trip for passengers was announced for its 160 years in 2026, and none was found for other years. Museum trains of the Historische Hafenbahn weren't found either.
- **Goods lines:** Wilster and St. Michaelisdonn - Brunsbüttel, Tornesch - Uetersen, Itzehoe - Lägerdorf, Hamburg-Billbrook - Glinde, Lübeck-St. Jürgen - Schlutup, Neuwittenbek - Kiel-Schusterkrug, Kiel-Oppendorf - Ostuferhafen, Fahrenkrug - Wahlstedt, and the port lines of Lübeck and Kiel.
- **Rendsburg - Rendsburg-Seemühlen:** goods line. Regular trains are planned from December 2029.
- **Flehm - Bad Malente-Gremsmühlen:** no track in our data. The museum society hopes to run there in 2027.
- **The Halligbahnen** (Dagebüll - Oland - Langeneß, Lüttmoorsiel - Nordstrandischmoor): only for the people who live there, and for goods.
- **Draisines:** Ratzeburg - Hollenbek, St. Michaelisdonn - Marne, Leck - Unaften, Neumünster - Ascheberg (Bokhorst) and Glückstadt.
- **Buchhorster Waldbahn** at Lauenburg (1.1 km): on request, and in 2025 on one day.
- **Park and field railways of about 1 km or less:** Bad Bramstedt, Lübeck (Vorwerker Kleinbahn), Tolk, Sierksdorf (Hansa-Park), Floggensee, Schwarzenbek, Dellstedt and Kappeln (Grauhöft).
- **Hamburg's U-Bahn,** which meets the line from Ulzburg Süd at Norderstedt Mitte.
- **Yards, ports and works sidings** have notes by place, and were not searched for by name.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **April 2027:** whether the long-distance trains Hamburg - København run as usual again. Buses replace them on many days until 18 March, and none run from 20 to 29 March 2027.
- **Summer 2027:** the new stop Bosbüll between Niebüll and Süderlügum, and how many trains run between Niebüll neg and Niebüll.
- **December 2027:** the new bridge over the Schlei, after which the two routes on both sides of it become one. Regular trains to Schönberger Strand.
- **2028:** the closures of Hamburg - Pinneberg (26 May to 23 June) and Hamburg - Lübeck (23 June to 9 December). From December, the S-Bahn to Kaltenkirchen.
- **December 2029:** the new station Hamburg-Altona at Diebsteich, which moves the ends of the lines there.
