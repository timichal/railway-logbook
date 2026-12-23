# How to write route notes

Every route has a user note (the public description) and an AI note (why it is entered this way). Both are written for someone who knows railways and doesn't know how the entry was made.

## User note

What a traveller wants to know. One to three short sentences, in this order. Leave out what doesn't apply:

1. **What it is**, where it has a name: "Bānītis narrow-gauge railway". Not what From or To already say: no "Lublin airport" on a route to Lublin Airport.
2. **How often**, always each way, never both directions added up:
   - about one an hour or more: "About 3 daytime trains an hour each way", "1 to 2 daytime trains an hour each way". Daytime is 7:00 to 19:00 on a weekday. Add weekends only where they differ: "about one at weekends".
   - fewer: "5 trains a day each way".
   - Count with `hourly.mjs` (by stops, from the timetable), not by matching shapes on the map, which misses trains.
3. **What differs along the line:** "Some trains terminate at Rakvere".
4. **What is at the end:** "No passenger trains over the border bridge to Ivangorod".
5. **Season, works, closure, with dates:** "Runs May to October, Thursday to Sunday". "Replaced by buses until 24 March 2027".

Say "as of 2026" for anything likely to change. A route with nothing to add beyond its tags gets only the frequency.

An excursion route doesn't say "No regular trains", which is plain from its being one. When they ended, or are to come back, is worth saying: "The last regular trains ran in summer 2018". Say when the excursions ran: "TurKol excursion trains ran in 2023 and 2026", never "seen in" or "found in", which is about the search and not the trains.

A note that names an operator ("TurKol excursion trains") goes with a link to its website, in `link` and `link_name`.

## AI note

The app shows it to the admin alone, and nobody edits it there. Fixed fields, only those with something to say, a few words each:

- **Ends:** why it starts or ends there, if it isn't obvious
- **Type:** / **Tags:** only for a judgement call
- **Unsure:** what is not confirmed
- **Recheck:** when, and what to look at

The tool adds the reason a route is proposed as hidden, the confidence and the sources.

## Both

- Every note and every field of the AI note ends with a full stop.
- State the fact, not what it does to the entry. "Some trains terminate at Rakvere", never "Rakvere terminators do not change the tag".
- Don't mention the feed, the tool, the path, the map's track or the rules, except under Unsure.
- Plain verbs: run, terminate, stop, close, reopen. No "serves as", "notably", "thin", "through the season", "judgement call", no dashes joining clauses, no "not X but Y".
- Full, ordinary sentences, not clipped maxims: "Trains are coordinated with the flight schedule and run only a few times a week in winter", never "The days follow the flights".
- Station names as in From/To. Dates as "11 December 2026". Numbers as digits, except "one".
- Same thing, same words, on every route.

## Usage tags

Use an existing tag where one fits. Create one where every existing tag would be slightly wrong and the kind of service is likely on several routes across Europe. A small exception (one train on Friday evening on a weekend line) goes in the user note, not in a tag. None created so far.

## What stays off the map

These get a route with a **Hidden** flag and a one-line reason, so the admin sees the decision and can show it:

- lines that run only on request, booking or charter
- park, beach and museum railways under 1 km
- uses that have ended, such as a finished diversion
- lines under repair, whose track is missing in OSM, until it is there
- lines closed for good before the timetable change of December 2026 (later ones are entered as closed, and shown)

A railway of 1 km or more with published running days is shown, however few the days. An ordinary line used by one-off charters is no route at all, unless a public excursion runs there every year.
