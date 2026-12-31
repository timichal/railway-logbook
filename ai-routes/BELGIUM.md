# Belgium

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Belgium are in `data/egtre/pages/`.

|     | Part                                                             | Area      | Routes                  | State                                  |
| --- | ---------------------------------------------------------------- | --------- | ----------------------- | -------------------------------------- |
| 1   | East: Luxembourg, Liège, Namur, Limburg, both Brabants, Brussels | `BE-east` | 129, 1 of them inactive | Done, all approved on 30 December 2026 |
| 2   | West: Antwerpen, Oost- and West-Vlaanderen, Hainaut              | `BE-west` | 131                     | Done, all approved on 30 December 2026 |

Four more were made and approved with the neighbours: Hergenrath - Aachen Hauptbahnhof with Germany, and Athus - Rodange, Autelbas [junction] - Kleinbettingen and Gouvy - Troisvierges with Luxembourg.

## The timetable

- `data/gtfs/be` holds SNCB's trains, version of 28 December 2026, from 25 December 2026 to 30 September 2027: https://data.gtfs.be/sncb/gtfs/be-sncb-gtfs.zip, a public copy of SNCB's open data. To be credited: "Source: SNCB/NMBS - Open Data", with the date.
- Made with `node ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/be <zip>`. Its stations have their French names.
- **Not in it:** Eurostar, ICE, Eurocity Direct and European Sleeper. The nightjets are.
- Trains were counted on Wednesday 27 January, Saturday 12 and Sunday 13 June 2027.
- **SNCB's own pages** (belgiantrain.be) refuse automated reading.
- `lab todo` lists links that are no gaps: between Antwerp's stations and to Sint-Niklaas it takes a way through the port, and at Kortrijk and Marchienne-au-Pont one through the yard.
- **Diverted trains are in it, on their dates.** They show as trains that skip their usual stops and take far longer, on days when the ordinary line has none. Or only as another border point: the Ouigo trains by Erquelinnes were first missed on 64 of 66 days. Compare departure with the next arrival: a long wait at a station looks the same otherwise. The tools don't search for this.

## Look out for

The closures of 2027, first and last day without trains:

| Line                                     | Without trains                                                                                                |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Arlon - Luxembourg                       | 6 to 15 February, 27 March to 12 April, 29 May to 7 June, 23 August to 13 September, 30 October to 8 November |
| Brussels-South - Nivelles - Luttre       | 1 to 9 May, as far as Nivelles also 15 to 17 May and four weekends                                            |
| Hasselt - Bilzen - Tongeren              | 27 March to 2 April (Bilzen - Tongeren to 29 March), and several weekends from February to April              |
| Leuven - Tienen, stopping trains         | 6 to 14 February                                                                                              |
| Anderlecht - Liedekerke, stopping trains | 27 March to 9 April                                                                                           |
| Wavre - Ottignies                        | 30 January to 1 February                                                                                      |
| Ottignies - Gembloux                     | 30 and 31 January, 20 and 21 March: trains by Fleurus                                                         |
| Liège - Pepinster                        | 27 February, half of the 28th, 27 and 28 March: IC trains by Montzen                                          |
| Lier - Aarschot                          | 6 and 7 February, 3 and 4 April: IC trains by Mechelen                                                        |
| Brussels Airport - Mechelen              | 27 and 28 February, 6 and 7 March, nearly all: IC trains by Aarschot and Lier                                 |
| Mons - Quévy                             | 13 February to 7 March, on to Hautmont to 12 March                                                            |
| Marchienne - Mariembourg                 | 20 February to 7 March                                                                                        |
| Brugge - Lichtervelde                    | 6 to 14 February, and four weekends                                                                           |
| Antwerpen-Zuid - Puurs                   | 29 March to 4 April, 10 and 11 April                                                                          |
| Geraardsbergen - Denderleeuw             | 27 March to 9 April, and three weekends                                                                       |
| Marchienne - Erquelinnes - Jeumont       | 3 to 29 August, and several weekends                                                                          |
| Brugge - the coast                       | 20 and 21 March                                                                                               |

Many lines of the west have a weekend or two without trains from January to April: the AI notes have them.

- **Arlon - Luxembourg in February:** one source has 13 to 22 February instead. `LUXEMBOURG.md` has the dates of the Luxembourg timetable, a day shorter at some ends.
- **Virton - Athus:** no trains in the timetable from 3 to 9 May 2027, unexplained.
- **Brussels:** on the weekends of 16 January and 13 March 2027 most tracks through the centre are closed, only the stopping trains call at Central, and the others run round the city by Simonis.
- **Linkebeek** may be merged with Moensberg later.
- **December 2027:** the weekend trains between Liège and Luxembourg by Gouvy are to change.

## The east

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 34, 36, 37 and 39) and the web were gone through. Lines were entered as far as their first split in the west.

### Where lines are split

- **Brussels:** Midi, Nord, Schaerbeek, Luxembourg, Etterbeek, Meiser, Arcades, Jette and Haren are where lines part. The lines to Schaerbeek and Meiser part at Schuman, but their platforms are 50 m apart there, so both routes start at Luxembourg, as the admin asked on 30 December 2026. Central has no split, though it is the station in the middle, and neither has Bockstael, where no line leaves.
- **Brussels, junctions:** Schaerbeek [junction] for the curve to the line by Schuman, Laeken - Laken [junction] for the curves from Simonis (it starts at Tour et Taxis) and to Schaerbeek, Moensberg [junction] for the lines to Halle and Linkebeek, and Machelen [south junction], [north junction] and [east junction], a triangle whose sides have different trains.
- **Zaventem, Diegem, Nossegem and Brussels Airport-Zaventem:** the curves to the airport.
- **Essene-Lombeek [junction] and Welle [junction]:** where the fast line between Brussels and Ghent leaves the one by Denderleeuw.
- **Weerde and Muizen** for the lines past Mechelen, and **Hombeek [junction]** for the one to Willebroek.
- **Herent, Wilsele [east junction] and [west junction]** for the curves past Leuven: from Herent, and from Mechelen, to Aarschot.
- **Bierset-Awans:** the high-speed line from Leuven joins there. It passes the station without a platform. **Bierset-Awans [junction]**, 0.6 km west, is for the freight line round Liège.
- **Hasselt [west junction] and [north junction], Jemeppe-sur-Sambre [north junction] and [east junction]:** for the curves past those stations, used by diverted trains.
- **Fleurus and Auvelais:** for the freight line between them, used by diverted trains.
- **Kiewit [junction]:** the lines to Genk and Mol part 1.6 km from the station.
- **Genk [junction] and Bilzen:** for the freight line between them, used by diverted trains for four days in 2027.
- **Kinkempois [junction]:** for the freight line round Liège, and for the curve to Angleur, inactive since December 2026. No switch joins the curve to the main line there, so its end lies straight across.
- **Autelbas [junction]:** see `LUXEMBOURG.md`.
- **Schaerbeek - Vilvoorde** follows the line by Buda. The slow line runs up to 300 m further east and has a note.
- **Flémalle-Haute - Liège** has two routes, one on each bank of the Meuse.

### Types decided

- **Regular:** every line in the timetable. Machelen [south junction] - [north junction] is regular though only international trains use it.
- **Regular, on weekdays only:** Herent - Wilsele [east junction], Jemeppe-sur-Sambre - Gembloux, Meiser - Arcades, Weerde - Muizen and Haren - Diegem. **On Sundays only:** Mechelen-Nekkerspoel - Muizen.
- **Heritage & tourist:** Évrehailles-Bauche - Ciney (Bocq), Mariembourg - Treignes (CFV3V) and Rognon - Rebecq (600 mm). Their days are those of 2026.
- **Special, for diversions** with dates in the timetable of 2027:

  | Route                                                 | Days                                                                   | How sure is the way       |
  | ----------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------- |
  | Genk [junction] - Bilzen                              | 30 March to 2 April                                                    | sure                      |
  | Fleurus - Auvelais                                    | 30 and 31 January, 20 and 21 March                                     | sure                      |
  | Jemeppe-sur-Sambre [north junction] - [east junction] | several weekends from 6 February to 7 March                            | sure                      |
  | Visé - Welkenraedt, by Montzen                        | 27 and 28 February, 27 and 28 March, and a late train on some weekdays | sure                      |
  | Tour et Taxis - Laeken - Laken [junction]             | 16 and 17 January, 13 and 14 March                                     | worked out from the times |
  | Schaerbeek [junction] - Schaerbeek                    | five weekends from 16 January to 25 April. Regular until December 2025 | sure                      |
  | Laeken - Laken [junction] - Schaerbeek                | 15 January, and seven weekends from 16 January to 4 April              | sure                      |
  | Wilsele [west junction] - [east junction]             | 6 and 7 February, 3 and 4 April                                        | worked out from the times |
  | Hasselt [west junction] - [north junction]            | 2 trains on 8 Sundays from 24 January to 19 September                  | worked out from the times |
  | Bierset-Awans [junction] - Kinkempois [junction]      | 3 late trains on 15 nights in January, February and March              | worked out from the times |
  | Schaerbeek - Haren, through the yard                  | 10 and 11 April, and one train on 16 days from 26 March to 30 April    | worked out from the times |

- **Inactive:** Kinkempois [junction] - Angleur (a night train until 12 December 2026). Only one source names this way, and the admin keeps it as an inactive route (30 December 2026).

### No routes for

- **Lines that diverted trains may use**, with no dates known: the curves at Haren (between Mechelen and Leuven) and Cureghem, and the tracks through the yard at Schaerbeek.
- **The curve at Libramont** between Namur and Bertrix, rebuilt in 2025, without regular passenger trains.
- **Freight lines:** Tongeren - Visé, Montzen - Aachen West, Diest - Tessenderlo, Genk - Waterschei, Statte - Marchin, Tamines - Aisemont, Tubize - Quenast, Tubize - Clabecq, Jupille - Hermalle-sous-Argenteau and Hermalle-sous-Huy - Flémalle.
- **Hamont - Weert** and **Eupen - Raeren:** no regular trains. One special train ran to Raeren, on 22 June 2025.
- **Special trains of a single day:** Aachen - Montzen (13 December 2025) and the paper mill at Virton (23 November 2024).
- **Rail bikes and draisines:** Munsterbilzen - Gellik, Sourbrodt - Kalterherberg and Falaën - Warnant.
- **Museum track under 1 km:** Sprimont (600 mm), Hombourg and the tram museum at Schepdaal.
- **Trams**, which get no notes either: the Tramway touristique de l'Aisne, and that of Han-sur-Lesse, which ended with 2025.
- **Yards and works sidings** have notes by place, and were not searched for by name.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Spring 2027:** the running days of the three museum lines.
- **June 2027:** whether a special train runs to Raeren for the station festival (5 and 6 June).
- **June 2027:** new dates for the diversions above. A line whose diversions have all ended becomes inactive.
- **December 2027:** the new timetable between Liège and Luxembourg.

### Open ends

None. The ends towards the west are joined, and so is Eijsden, with the Netherlands.

## The west

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 34, 36 and 38) and the web were gone through. Of the 131 routes 122 are regular, 3 heritage and 6 special. 4 start in France and are in `FR.json`, 1 is in `NL.json`.

Three routes of the east were entered again with new ends, for the lines that part from them here: Lier [junction] - Aarschot, Braine-le-Comte - Lembeek and Marchienne-Zone [junction] - Mariembourg.

### Where lines are split

- **Antwerp:** Centraal, Berchem, Zuid and Luchtbal. The lines to Essen and Noorderkempen part at Luchtbal, where both already have their own tracks: the one to Essen meets the line from Centraal, the one to Noorderkempen the line round the tunnel (30 December 2026). **Antwerpen-Oost [junction]** is for the way round the tunnel, **Mortsel [junction]** and **Kontich-Lint [junction]** for the lines to Lier, **Luithagen [junction]**, **Boechout [junction]** and Mortsel-Liersesteenweg for line 27A, and **Lier [junction]** for Herentals and Aarschot.
- **Breda [south junction]:** the curve to Breda leaves the high-speed line to Rotterdam. The line on is in `NETHERLANDS.md`.
- **Ghent:** Sint-Pieters, Dampoort, Gentbrugge, Merelbeke, Melle and De Pinte. **Ledeberg [junction]** is for the line to Dampoort, **Melle [junction]** for the curve to the fast line.
- **Kortrijk:** [east junction] for Deinze and Oudenaarde, [west junction] for Poperinge and Lichtervelde, [central junction] and [south junction] for the curve past the station.
- **The coast:** **Blauwe Toren [junction]** for Blankenberge, **Dudzele [junction]** for Knokke, **Zeebrugge [junction]** for Strand and Dorp.
- **High-speed line to France:** split at Lembeek, Silly, **Le Coucou [junction]** and **Fretin [east junction]**. Between Le Coucou and Silly, and between Lembeek and Halle, it runs beside the ordinary line and one route covers both.
- **Jurbise:** [north junction] and [east junction], for the curve that the zoo trains use.
- **La Louvière:** Centre, Sud, [west junction] and [east junction]. **Manage [junction]** and Familleureux are the triangle at Manage.
- **Soignies [junction] and Écaussinnes [junction]:** for the curve between them, used by diverted trains.
- **Charleroi:** Marchienne-au-Pont and **Marchienne-Zone [junction]**. The curve between them, past Charleroi-Central, is used by diverted trains.

### Types decided

- **Regular, on weekdays only:** Antwerpen-Centraal - Antwerpen-Oost [junction] and on to Luchtbal, Kontich-Lint [junction] - Lier, Burst - Aalst, Welle [junction] - Denderleeuw, Gentbrugge - Merelbeke, Melle - Melle [junction], Zeebrugge-Dorp, La Louvière [west junction] - La Louvière-Centre and Familleureux - Manage.
- **Antwerpen-Oost [junction]:** one train a day from Noorderkempen, and since December 2026 GoVolta between Amsterdam and Paris on most days. That GoVolta goes this way is from EGTRE alone.
- **Regular, in the season:** Zeebrugge-Strand, the curve past Kortrijk (one train each way between Charleroi and Blankenberge) and the curve at Jurbise (Schaerbeek - Cambron-Casteau).
- **Heritage & tourist:** Maldegem - Eeklo, Donk - Maldegem (600 mm) and Baasrode-Noord - Puurs (Seinhuiskaai). Their days are those of 2026.
- **Special, for diversions:** Antwerpen-Oost [junction] - Antwerpen-Berchem, when the tunnel is closed: 23, 24, 30 and 31 January, 6, 7, 13 and 15 to 19 February, 20 and 21 March and 10 April 2027. The way was worked out from the stops and times.
- **Special, for diversions, too:** Marchienne-au-Pont - Marchienne-Zone [junction], for the Ouigo trains between Brussels and Paris on the 66 days when they cross the border at Erquelinnes, and Soignies [junction] - Écaussinnes [junction], for one train each on 23 and 24 January 2027. They were notes first. The admin wants a route wherever a date is known (30 December 2026).

- **Special, for diversions, by line 27A:** Antwerpen-Berchem - Luithagen [junction], and on to Mortsel-Liersesteenweg (trains between Rotterdam and Brussels on 8 days from 23 January to 21 March 2027, and one on 20 February) and to Boechout [junction] (trains between Lier and Antwerpen-Berchem on 31 January, 27 and 28 March and 10 and 11 April 2027). Five trains used it on weekdays in 2026. Only the platforms show it: 1 and 4 at Antwerpen-Berchem lead to line 27A alone. It was a note first, as the stops are the usual ones (30 December 2026).

### No routes for

- **The link at Antoing** between the high-speed line and Tournai: EGTRE has it for the trains between Brussels and Paris in August 2024. No source names their way in August 2026, when the works lay between Halle and Silly and the journey took 15 minutes more.
- **Second ways of lines that have a route:** line 130C at Couillet, the northern way from Gent-Sint-Pieters to Drongen, the one into Brugge at Oostkamp, the second track of the curve at Melle, and the second pair of tracks between Mechelen and Duffel.
- **Freight lines:** the ports of Antwerp, Ghent and Zeebrugge, Wondelgem - Zelzate - Terneuzen, Herentals - Geel and the curves at Kontich, Lissewege, Muizen, Ekeren and Monceau. Trains were diverted through the yards at Monceau on 5 and 6 December 2026, which gets no route: it is the way of the regular line, a few tracks further west (the admin, 30 December 2026).
- **Dendermonde - Baasrode-Noord:** track of the museum railway, whose trains start at Baasrode-Noord.
- **Park railways:** the steam trains at Pairi Daiza (600 mm, 2 km), Plopsaland at De Panne, Bobbejaanland at Lichtaart and the mill at Wildert.
- **Rail bikes:** Kapellen - Brasschaat.
- **Trams and metro**, without notes: the Charleroi Metro, which `lab todo` goes on listing, the Kusttram and the tram museum Lobbes - Thuin.
- **Yards and works sidings** have notes by place, and were not searched for by name.

### To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **Spring 2027:** the running days of the three museum lines, and how often GoVolta runs from April.
- **June 2027:** when the high-speed line closes in August. It is renewed every summer until 2035, and no source says which way the trains took in 2026 (6 to 23 August). With dates and a way, the link at Antoing gets a route.
- **July 2027:** a TGV between Brussels and Basel by Lille is planned.
- **End of 2027:** the third and fourth track between Ghent and Bruges.

### Open ends

| End                    | Point                | The line that ends there  | For part |
| ---------------------- | -------------------- | ------------------------- | -------- |
| Tourcoing              | 3.1682334,50.7164545 | from Mouscron             | France   |
| Baisieux               | 3.2346646,50.6185770 | from Froyennes            | France   |
| Fretin [east junction] | 3.1682769,50.5716982 | from Le Coucou [junction] | France   |
| Hautmont               | 3.9154502,50.2539408 | from Quévy                | France   |
| Jeumont                | 4.0862977,50.2962166 | from Erquelinnes          | France   |
