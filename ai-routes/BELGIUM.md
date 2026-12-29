# Belgium

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Belgium are in `data/egtre/pages/`.

|     | Part                                                             | Area      | Routes                 | State                                       |
| --- | ---------------------------------------------------------------- | --------- | ---------------------- | ------------------------------------------- |
| 1   | East: Luxembourg, Liège, Namur, Limburg, both Brabants, Brussels | `BE-east` | 128, 1 of them inactive | Entered on 29 December 2026, to be approved |
| 2   | West: Antwerpen, Oost- and West-Vlaanderen, Hainaut              | `BE-west` |                        | Not begun                                   |

Four more were made and approved with the neighbours: Hergenrath - Aachen Hauptbahnhof with Germany, and Athus - Rodange, Autelbas [junction] - Kleinbettingen and Gouvy - Troisvierges with Luxembourg.

## The timetable

- `data/gtfs/be` holds SNCB's trains, version of 28 December 2026, from 25 December 2026 to 30 September 2027: https://data.gtfs.be/sncb/gtfs/be-sncb-gtfs.zip, a public copy of SNCB's open data. To be credited: "Source: SNCB/NMBS - Open Data", with the date.
- Made with `node ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/be <zip>`. Its stations have their French names.
- **Not in it:** Eurostar, ICE, Eurocity Direct and European Sleeper. The nightjets are.
- Trains were counted on Wednesday 27 January, Saturday 12 and Sunday 13 June 2027.
- **SNCB's own pages** (belgiantrain.be) refuse automated reading.
- `lab todo` and `linkGaps.mts` still list the links into the west.
- **Diverted trains are in it, on their dates.** They show as trains that skip their usual stops and take far longer, on days when the ordinary line has none. Compare departure with the next arrival: a long wait at a station looks the same otherwise. The tools don't search for this, so the west needs the same search.

## Look out for

The closures of 2027, first and last day without trains:

| Line                                | Without trains                                                                            |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| Arlon - Luxembourg                  | 6 to 15 February, 27 March to 12 April, 29 May to 7 June, 23 August to 13 September, 30 October to 8 November |
| Brussels-South - Nivelles - Luttre  | 1 to 9 May, as far as Nivelles also 15 to 17 May and four weekends                        |
| Hasselt - Bilzen - Tongeren         | 27 March to 2 April (Bilzen - Tongeren to 29 March), and several weekends from February to April |
| Leuven - Tienen, stopping trains    | 6 to 14 February                                                                          |
| Anderlecht - Liedekerke, stopping trains | 27 March to 9 April                                                                  |
| Wavre - Ottignies                   | 30 January to 1 February                                                                  |
| Ottignies - Gembloux                | 30 and 31 January, 20 and 21 March: trains by Fleurus                                     |
| Liège - Pepinster                   | 27 February, half of the 28th, 27 and 28 March: IC trains by Montzen                      |
| Lier - Aarschot                     | 6 and 7 February, 3 and 4 April: IC trains by Mechelen                                    |
| Brussels Airport - Mechelen         | 27 and 28 February, 6 and 7 March, nearly all: IC trains by Aarschot and Lier             |

- **Arlon - Luxembourg in February:** one source has 13 to 22 February instead. `LUXEMBOURG.md` has the dates of the Luxembourg timetable, a day shorter at some ends.
- **Virton - Athus:** no trains in the timetable from 3 to 9 May 2027, unexplained.
- **Brussels:** on the weekends of 16 January and 13 March 2027 most tracks through the centre are closed, only the stopping trains call at Central, and the others run round the city by Simonis.
- **Linkebeek** may be merged with Moensberg later.
- **December 2027:** the weekend trains between Liège and Luxembourg by Gouvy are to change.

## The east

EGTRE, the timetable, museum and narrow-gauge track in OSM, the atlas (maps 34, 36, 37 and 39) and the web were gone through. Lines were entered as far as their first split in the west.

### Where lines are split

- **Brussels:** Midi, Nord, Schaerbeek, Schuman, Etterbeek, Meiser, Arcades, Jette, Bockstael and Haren are where lines part. Central has no split, though it is the station in the middle.
- **Brussels, junctions:** Schaerbeek [junction] for the curve to the line by Schuman, Laeken - Laken [junction] for the curve from Simonis (it starts at Tour et Taxis), Moensberg [junction] for the lines to Halle and Linkebeek, and Machelen [south junction], [north junction] and [east junction], a triangle whose sides have different trains.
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

  | Route                                                        | Days                                                                      | How sure is the way        |
  | ------------------------------------------------------------ | ------------------------------------------------------------------------- | -------------------------- |
  | Genk [junction] - Bilzen                                     | 30 March to 2 April                                                       | sure                       |
  | Fleurus - Auvelais                                           | 30 and 31 January, 20 and 21 March                                        | sure                       |
  | Jemeppe-sur-Sambre [north junction] - [east junction]        | several weekends from 6 February to 7 March                               | sure                       |
  | Visé - Welkenraedt, by Montzen                               | 27 and 28 February, 27 and 28 March, and a late train on some weekdays    | sure                       |
  | Tour et Taxis - Laeken - Laken [junction]                    | 16 and 17 January, 13 and 14 March                                        | worked out from the times  |
  | Schaerbeek [junction] - Schaerbeek                           | the same, and 23 and 24 January. Regular trains until 13 December 2025    | worked out from the times  |
  | Wilsele [west junction] - [east junction]                    | 6 and 7 February, 3 and 4 April                                           | worked out from the times  |
  | Hasselt [west junction] - [north junction]                   | 2 trains on 8 Sundays from 24 January to 19 September                     | worked out from the times  |
  | Bierset-Awans [junction] - Kinkempois [junction]             | 3 late trains on 15 nights in January, February and March                 | worked out from the times  |

- **Inactive:** Kinkempois [junction] - Angleur (a night train until 12 December 2026).

### No routes for

- **Lines that diverted trains may use**, with no dates known: the curves at Machelen and Cureghem, and the tracks through the yard at Schaerbeek.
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

| End                 | Point                                          | The line that ends there                         | For part        |
| ------------------- | ---------------------------------------------- | ------------------------------------------------ | --------------- |
| Luttre              | 4.3838756,50.5061815                           | from Linkebeek                                   | West            |
| Charleroi-Central   | 4.4386689,50.4042996                           | from Jemeppe-sur-Sambre                          | West            |
|                     | 4.4387335,50.4045498                           | from Ottignies                                   | West            |
|                     | 4.4386153,50.4040924                           | from Mariembourg                                 | West            |
| Braine-le-Comte     | 4.1387294,50.6054999                           | from Halle                                       | West            |
| Halle               | 4.2406863,50.7336448                           | none yet: the high-speed line to France          | West            |
| Enghien             | 4.0471408,50.6972946                           | from Halle and Geraardsbergen, on towards Ath    | West            |
| Geraardsbergen      | 3.8720792,50.7703965                           | from Enghien                                     | West            |
| Denderleeuw         | 4.0713776,50.8918839                           | from Liedekerke                                  | West            |
| Welle [junction]    | 4.0500798,50.9046389                           | from Essene-Lombeek [junction]                   | West            |
| Dendermonde         | 4.1008774,51.0228169                           | from Jette and Hombeek [junction]                | West            |
| Hombeek [junction]  | 4.4157333,51.0132645                           | from Dendermonde and Mechelen, on towards Willebroek | West        |
| Mechelen            | 4.4834809,51.0178400                           | from Muizen                                      | West            |
|                     | 4.4837741,51.0176929                           | from Weerde                                      | West            |
|                     | 4.4841071,51.0175259                           | from Machelen [north junction]                   | West            |
| Mechelen-Nekkerspoel | 4.4904260,51.0302902                          | from Muizen: the line from Mechelen splits there | West            |
| Lier                | 4.5619002,51.1360540                           | from Aarschot                                    | West            |
| Mol                 | 5.1145158,51.1905771                           | from Kiewit [junction]                           | West            |
|                     | 5.1145012,51.1906095                           | from Hamont                                      | West            |
| Eijsden             | 5.7101222,50.7720420                           | from Visé                                        | Netherlands     |

- **Denderleeuw - Welle [junction]** is left for the west. Two trains each way on weekdays use it, between Geraardsbergen and Ghent.
