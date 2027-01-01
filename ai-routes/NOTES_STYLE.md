# How to write route notes

Every route has a user note (the public description) and an AI note (why it is entered this way). Both are written for someone who knows railways and doesn't know how the entry was made. The usage tags, and what is inactive, are in `BRIEF.md`.

## User note

What a traveller wants to know. One to three short sentences, in this order. Leave out what doesn't apply:

1. **What it is**, where it has a name: "Bānītis narrow-gauge railway". Not what From or To already say: no "Lublin airport" on a route to Lublin Airport.
2. **How often**, by level and not by number (decided on 24 December 2026, as the counts change with every timetable). It means each way on a weekday, without saying so:

   | Trains each way                | The note says                                               |
   | ------------------------------ | ----------------------------------------------------------- |
   | 2 or more an hour in daytime   | Multiple trains an hour.                                    |
   | 1 to 2 an hour                 | One to two trains an hour.                                  |
   | about one an hour              | About one train an hour.                                    |
   | about 6 to 15 a day            | Regular service throughout the day.                         |
   | the same, a gap of 5 h or more | Several trains a day, with long gaps between them.          |
   | the same, spread not looked up | Several trains a day.                                       |
   | 3 to 5 a day                   | A few trains a day.                                         |
   | 1 to 2 a day                   | One train a day. Two trains a day. One to two trains a day. |
   - Daytime is 7:00 to 19:00, and the gap is looked for between 6:00 and 20:00.
   - Weekends only where the level changes and clearly fewer trains run: "about one at weekends", "less often at weekends".
   - "Long-distance trains" where no others run.
   - A seasonal or tourist line gives its running days, not its trips, unless there are only one or two a day.
   - Only the main pattern of those days, and the rest summed up: "They run on Tuesdays, Thursdays and Sundays in July, less often in August, and on various holidays", not every weekday with its last date, Easter, Whitsun, the autumn holidays and December one by one. The exact days go in the AI note's sources (decided on 28 December 2026).
   - **Keep it short where few trains run** (decided on 29 December 2026): who uses the line, the main pattern, and what isn't known yet. "Used by Tågåkeriet i Bergslagen trains from Falun, mostly on Sundays. None run until 20 February 2027, and the 2027 timetable is still to be published." A museum line gets its months and "mostly at weekends". Single dates, other operators' odd trains, the way trains take in the other direction and last year's pattern go in the AI note.
   - Count with `hourly.mjs` (by stops, from the timetable), not by matching shapes on the map, which misses trains. The count goes in the AI note. Count a weekday in January, one in April and one in October: trains can be added during the timetable year (Slovakia, 1 March and 13 June 2027), and the level is the one that holds for most of it.
3. **What differs along the line:** "Some trains terminate at Rakvere". "More often between Rīga and Sloka".
4. **What is at the end:** "No passenger trains over the border bridge to Ivangorod". Only where track goes on: not at Rédics, where the line to Lendava is long gone.
5. **What is worth knowing**, only with a source: a line opened or reopened since about 2015, and after how long ("Reopened on 11 June 2023 after 29 years"), but only after several years: closures of some months for works are common, and no news once the trains are back (Besançon - Morteau, eight months; decided on 1 January 2027). Steam trains, what is unusual about it.
6. **Season, works, closure, with dates:** "Runs May to October, Thursday to Sunday". "Replaced by buses until 24 March 2027". Works that the trains run through stay out of the note: "Being rebuilt until 2028" reads as if no trains ran.

Who runs it is "Run by the Kandertalbahn", never "It is run by" or "They are run by". What the line is, after how often, is "This is the old line along the Rhine", never "It is the old line" (both decided on 28 December 2026).

Say "as of 2026" for anything likely to change. A route with nothing to add beyond its tags gets only the frequency.

An excursion route doesn't say "No regular trains", which is plain from its being one. When they ended, or are to come back, is worth saying: "The last regular trains ran in summer 2018". Say when the excursions ran: "TurKol excursion trains ran in 2023 and 2026", never "seen in" or "found in", which is about the search and not the trains.

A Special route always has a link, in `link` and `link_name`, unless it is a diversion: the operator's website or, where there is none that is up to date, an article about the trains. So does any note that names an operator ("TurKol excursion trains").

## AI note

The app shows it to the admin alone, and nobody edits it there. Fixed fields, only those with something to say, a few words each:

- **Ends:** why it starts or ends there, if it isn't obvious
- **Type:** / **Tags:** only for a judgement call
- **Trains:** how many run, where the sources below don't give the count
- **Unsure:** what is not confirmed
- **Recheck:** when, and what to look at

The tool adds "Track" where it is missing in OSM, the confidence and the sources.

## Both

- Every note and every field of the AI note ends with a full stop.
- State the fact, not what it does to the entry. "Some trains terminate at Rakvere", never "Rakvere terminators do not change the tag".
- Don't mention the feed, the tool, the path, the map's track or the rules, except under Unsure.
- Plain verbs: run, terminate, stop, close, reopen. No "serves as", "notably", "thin", "through the season", "judgement call", no dashes joining clauses, no "not X but Y".
- Full, ordinary sentences, not clipped maxims: "Trains are coordinated with the flight schedule and run only a few times a week in winter", never "The days follow the flights".
- Station names as in From/To. Dates as "11 December 2026". Numbers from one to nine as words, from 10 on as digits: "on eight days in 2026", "every two hours" (decided on 31 December 2026; routes approved before that may still have 3 to 9 as digits). Always digits in dates, times, measures ("2 km") and names ("High-speed line 2", "platform 3"), and in the counts of trains in the AI note.
- Same thing, same words, on every route.
