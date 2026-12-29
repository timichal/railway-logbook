# Luxembourg

Read with `README.md` and `BRIEF.md`. EGTRE's pages on Luxembourg are in `data/egtre/pages/`.

Made in one session, as a whole, on 29 December 2026: 31 routes, 24 regular, 6 heritage and 1 special. All approved. 24 of them are in `LU.json`. The 3 that start in Belgium are in `BE.json` and the 4 that start in France in `FR.json`. Wasserbillig - Igel was made with Germany and is approved. EGTRE, the timetable, the plan of works for 2027, the museum lines' own pages, the atlas (maps 31 and 39), narrow-gauge track in OSM and the web were gone through. The leftover track is in `LU.track-notes.json`.

## The timetable

- `data/gtfs/lu` holds the trains of the national feed, version of 23 December 2026, to 2 July 2027: https://data.public.lu/fr/datasets/horaires-et-arrets-des-transport-publics-gtfs/ (CC BY, so to be credited). A new file comes about every week.
- Made with `node ai-routes/tools/mergeFeeds.mjs ai-routes/data/gtfs/lu <zip>`. Its message that `feed_info.txt` is missing is harmless.
- Trains were counted on Wednesday 20, Saturday 23 and Sunday 24 January 2027, and on 22 and 23 May where works stopped them in January.
- **The works for the whole year** are in the plan of the ACF, which assigns the train paths: https://acf.gouvernement.lu/dam-assets/sillon/planification-des-travaux-sur-le-reseau-ferre-luxembourgeois/planning-travaux-2027-edition-2026-07-21.pdf. `pdftotext -table` keeps each closure beside its dates, `-layout` mixes them up. Where the timetable covers the same dates, the two agree. The closures after 2 July come from the plan alone, whose edition is of July 2026.
- cfl.lu's page on works (error 500) and mnm.lu (title only) could not be read.

## Look out for

The closures of 2027, first and last day without trains. Those at single weekends are in the AI notes, where known.

| Line                                | From the timetable                                                               | Planned                                                                           |
| ----------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Luxembourg - Bertrange-Strassen     | 6 to 14 February, 27 March to 6 June                                             | 17 to 25 July                                                                     |
| Luxembourg - Kleinbettingen (Arlon) | 6 to 14 February, 27 March to 11 April, 29 May to 6 June                         | 23 August to 12 September, 30 October to 7 November                               |
| Luxembourg - Leudelange - Pétange   | 6 to 14 February, 29 May to 6 June. East of Leudelange also 27 March to 11 April | East of Leudelange 23 August to 12 September, whole line 30 October to 7 November |
| Howald - Bettembourg                |                                                                                  | 16 July to 22 August                                                              |
| Bettembourg - Hettange-Grande       |                                                                                  | 1 to 9 September                                                                  |
| Bettembourg - Volmerange-les-Mines  | 29 May to 6 June                                                                 | 16 July to 1 August, 30 October to 7 November                                     |
| Rodange - Athus and Longwy          | 6 to 14 February, 24 April to 9 May, 29 May to 6 June                            |                                                                                   |
| Luxembourg - Mersch                 | 27 March to 11 April                                                             |                                                                                   |
| Mersch - Ettelbruck - Diekirch      | 22 March to 11 April                                                             |                                                                                   |
| Noertzange - Rumelange              | 3 to 14 May                                                                      |                                                                                   |

- **Hollerich** has no stop from 27 March 2027 on, as its station is rebuilt until 2034 by EGTRE. The trains to Arlon and Pétange pass it.
- **The new line Howald - Bettembourg** is to open on 15 September 2027 and needs a route of its own.
- **Luxembourg:** its dot in OSM snaps to a western track that has no way to Cents-Hamm. A search from there goes 131 km round. It is no error in OSM: only the eastern tracks lead to Wasserbillig.
- **Audun-le-Tiche** may lose its trains in 2028, by EGTRE alone.

## Where lines are split

- **A triangle of stations:** Luxembourg, Hollerich and Howald, each side a route.
- **At the station:** Bettembourg, Noertzange, Esch-sur-Alzette, Pétange, Rodange, Ettelbruck and Kautenbach, where lines part, and Dudelange-Usines, where the trains of Sundays end. The lines to Athus and Longwy part 0.4 km from Rodange.
- **Autelbas [junction]**, 4.7 km from Arlon, is where the lines to Luxembourg and Athus part. It has no station.
- **At the border:** Kleinbettingen, Troisvierges and Wasserbillig, the last stations in the country.
- **No split** at Berchem and Oetrange, as the line between them has no passenger trains.
- **The museum lines** are split where trains reverse: at Fond-de-Gras and Doihl. Lasauvage-Carreau is a split for the branch to the church.

## Types decided

- **Regular:** every line in the timetable.
- **Special, for diversions:** Hollerich - Howald, the curve past Luxembourg. Trains of line 70 use it from 12 April to 28 May 2027, and those from Longwy also from 7 June to 22 August.
- **Heritage & tourist:** the Train 1900 (Bois de Rodange - Fond-de-Gras - Pétange) and the Minièresbunn (Fond-de-Gras Giedel - Doihl - Lasauvage-Carreau, on to Saulnes and Lasauvage-Église). Their days are those of 2026.

## No routes for

- **Berchem - Syren - Oetrange**, with its curve towards Luxembourg: freight alone. The timetables of February and October 2025 and April 2026 had no passenger train on it either.
- **The line past Bettembourg:** special trains in July and August 2024, and a few diverted ones in February 2018.
- **Colmar-Berg - Bissen:** freight. Passenger trains ended on 24 September 1967.
- **Tétange - Langengrund**, the port of Mertert, Sanem, and the steelworks at Belval and Differdange: freight.
- **Museum trains on a tour or a site:** the mining museum at Rumelange (a circle of 4.2 km, ridden only on the booked tour), the slate museum at Haut-Martelange and Ellergronn at Esch-sur-Alzette.
- **The link at Fond-de-Gras** between the stations of the two museum lines (0.3 km), used by the first and the last Minièresbunn train of the day.
- **Light rail:** the tram of Luxembourg and the funicular at Pfaffenthal have no notes.

## To look at again

`lab rechecks` has the dates of the routes. Beside them:

- **April 2027:** the season of the museum lines.
- **June 2027:** a newer edition of the plan of works, for the closures of the autumn.
- **September 2027:** the new line to Bettembourg.

## Open ends

- **France:** Longwy (5.7690337,49.5128465) and Hettange-Grande (6.1567586,49.4077422). Audun-le-Tiche and Volmerange-les-Mines are ends of lines.
