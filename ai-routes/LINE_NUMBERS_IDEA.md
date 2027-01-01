# Idea: line numbers on routes

Written down on 28 December 2026. Feasible, tried on a sample. Not decided, nothing built.

Each route would show the passenger lines that run on it, such as RB56 in Germany or Ex1 in Czechia, as small labels like the usage tags. Later, a search for "RB56" could highlight the whole line on the map.

## Why it is feasible

- The timetables in `data/gtfs/` have the line in `route_short_name`, and `lab init` keeps it with every pattern of stops (`tt_day.line`) and its way along the track (`tt_shape`).
- `lab path` already looks up the trains that cover a route: those whose way covers over 85 % of its length. The same query, grouped by line, gives the lines with their trains a day.
- Routes are split where lines branch, so most have one clear set of lines.

Tried on routes in the area that was loaded that day, trains a day in both directions together:

| Route                                  | Lines found                                                        |
| -------------------------------------- | ------------------------------------------------------------------ |
| Königs Wusterhausen - Frankfurt (Oder) | RB36 32                                                            |
| Lübbenau (Spreewald) - Calau           | RE7 33, RE20 28, RE2 8                                             |
| Britz - Angermünde                     | RE3 42, RE9 17, 15 6, 17 5                                         |
| Holthusen - Ludwigslust                | RE8 22, RE5 3, and five long-distance lines with about one or less |

## Which countries have line numbers

A rough count of the trips in each timetable, replacement buses included where the feed lists them:

| Country                                                        | Trips with a line number | The rest                                        |
| -------------------------------------------------------------- | ------------------------ | ----------------------------------------------- |
| Germany                                                        | 97 %                     | "RE", "IC" or a train number                    |
| Austria                                                        | 86 %                     | Operators' names and train numbers              |
| Czechia                                                        | 83 %                     | Train numbers ("Os 15351")                      |
| Poland                                                         | 60 %                     | Operators or kinds of train ("AR", "IC", "TLK") |
| Hungary                                                        | 56 %                     | Kinds of train ("Sz", "IC")                     |
| Estonia                                                        | To be checked            | Its codes (R12, E33) may be patterns of stops   |
| Slovakia, Romania, Slovenia                                    | None                     | Train numbers only                              |
| France                                                         | To be checked            | All of Transilien's have one, the rest is a mix |
| Croatia, Latvia, Bulgaria, Serbia, Bosnia, Greece and the rest | None                     | Nothing, or the operator                        |

So it would cover some countries well and others not at all, which the app has to show without looking broken.

## Paris, a good first case

The admin's thought of 1 January 2027: with its RER lines, Paris would suit this well. The line is what people there know a railway by, and the Transilien feed has a letter on every trip: RER A to E, and H, J, K, L, N, P, R, U and V. Each has a colour of its own, which the labels could take.

Tried on a few routes, trains on Wednesday 20 January 2027 in both directions together:

| Route                                      | Lines found                                               |
| ------------------------------------------ | --------------------------------------------------------- |
| Asnières-sur-Seine - Paris Saint-Lazare    | L 135, J 76                                               |
| Montsoult - Maffliers - Luzarches          | H 53                                                      |
| Juvisy - Choisy-le-Roi                     | C 151, and 7 trains under SNCF's codes                    |
| Saint-Denis - Pierrefitte - Stains         | D 299, and some 50 trains under SNCF's codes              |
| Châtelet - Les Halles - Gare de Lyon       | E 6, which is wrong: RER A and D run here                 |
| Châtelet - Les Halles - Paris Gare du Nord | E 6 and regional trains, also wrong: RER B and D run here |

So it works in most places, but not at Châtelet, where the trains probably have the wrong way in `tt_shape` (not looked into). That has to be solved first. Two more gaps:

- **The tram-trains** T4, T11, T12, T13 and T14 are in no feed, so their labels would come from elsewhere. Their notes name the line already.
- **The rest of France** has a mix in the same field: codes such as K4, C13 and P25, longer ones such as 421A, and pairs of stations for long-distance trains. Which of them passengers know has to be checked by region.

## What to look out for

- **Diversions and single trains** turn up as lines. A minimum is needed, such as running on most days of the timetable, or a few trains a day.
- **German long-distance lines are bare numbers** ("15", "17"). The kind of train has to be added from elsewhere in the feed, or they are left out.
- **A line that covers only part of a route** is missed by the 85 % rule. Either it is left out, or shown as "part of the way".
- **Lines are renumbered** every December, and sometimes in between. So they have to be made by a script and made again with each new timetable, never typed in by hand.
- **`lab init` holds one area at a time** and drops the last one, so the lines have to be stored area by area.
- **Long closures** hide a line from the timetable, though it will be back.

## How it could be built

1. A column of its own on `railway_routes`, not `usage_tags`: those are chosen by the admin and stay, while these are generated and replaced. Not "line" in its name, as Japan's `name` and `other_names` are that already.
2. A command in `tools/lab` that fills it for the loaded area, with the minimum above, and prints what changed.
3. Something for the admin to add or hide a line on one route, kept apart from what is generated, so that the next run doesn't undo it.
4. Shown with the route's other text (`GET /api/route-details`, `POST /api/v1/routes/metadata`), as the route tile carries no text.
5. Later, a search by line. Japan's search by line (`lineMembership.ts`) is the model. The same number exists in several places (S1, RB20), so a result needs its region or operator beside it.

The best time is after Europe's routes are done, in one run over fresh timetables, as routes are still being split and joined.

## To decide

- Regional and suburban lines alone, or long-distance ones too.
- What a route shows where the country has no line numbers: nothing, most likely.
- Whether the lines are only shown, or searched as well.
- The terms of each feed. The lines themselves are facts, but check before publishing what is made from the feeds.
