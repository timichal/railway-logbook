# Idea: routes for lines that only diverted trains use

Written down on 28 December 2026. The admin wants it, but later, once Europe's routes are finished: it is a bigger change. Until then the rules in `BRIEF.md` stay as they are, and such lines get notes.

**What the admin wants:** a line that is used for diversions, even sparsely, should get a route. Someone whose train is sent that way can't mark the ride otherwise.

## How it is now

- `BRIEF.md` (sections 5 and 7) gives a route to diversions with known dates: Special with the tag "Diversions" where more are planned, Regular where they last a year or more, inactive where the last ended this year.
- It doesn't say what happens where trains "may be diverted" but nobody gives a date. In Germany these all became notes. EGTRE names most of them, without dates.
- A few with known trains became notes too, as the agents found them too small to count, which no rule says: Viersen-Helenabrunn - Rheydt (8 to 11 December 2026), Dortmund-Mengede - Dortmund-Scharnhorst (one train each on 6 and 9 December 2026) and Großkrotzenburg - Hanau Nord (8 December 2026 and 10 February 2027).

Different notes that mention diversions, on 28 December 2026, once all of Germany was entered. Not all are for such lines, as some only mention an old diversion:

| Country     | Notes |
| ----------- | ----- |
| Germany     | 97    |
| Poland      | 17    |
| Austria     | 5     |
| Czechia     | 5     |
| Slovakia    | 3     |
| Five others | 7     |

## Where to find them

- The notes in `data/routes/<CC>.track-notes.json` with "divert" or "diversion" in them.
- The countries' files, under "No routes for": "Diversions without dates" and "Ways used only by diverted trains, on days not known" in `GERMANY.md`. Not every line named there has the word in its note.
- EGTRE's pages: the entries that say "may be used by diverted trains". They also give the ways from junction to junction.

## To decide first

- **What is enough for a route:** any mention in EGTRE, or at least one diversion that is known to have run? EGTRE says "may be used" of many curves.
- **Tracks beside a line that has a route.** "One way, one route" would still leave these as notes, as the ride is marked on the route beside them (the goods lines between Gelsenkirchen, Bochum and Dortmund).
- **Splits.** Each such line would split the regular lines at both its ends, after section 2 of `BRIEF.md`: dozens of new splits, most of them on approved routes, which then need approval again. Or these routes are an exception that splits nothing.
- **Type and tags.** Special with "Diversions" fits. The user note would say that no dates are known.
- **On the map,** Special routes are drawn dashed and left out of the progress in Europe, so these wouldn't make anybody's network look less complete.

## How it could go

One pass over all countries, once Europe is mapped: make the list from the places above, let the admin decide the points before, enter the routes, delete their notes (rows in `explained`), and change the rule in `BRIEF.md`.

The wording of the notes that stay needs a look in the same pass: "Only diverted passenger trains use it" says more than EGTRE does, where no date is known.
