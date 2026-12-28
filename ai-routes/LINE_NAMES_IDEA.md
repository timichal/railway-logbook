# Idea: names of railway lines on Europe's routes

Written down on 28 December 2026. The admin's idea, for later. Not decided, nothing built.

Many lines have a name of their own: Lahntalbahn, Riedbahn, Main-Weser-Bahn, Semmeringbahn. Either every route whose line has one should give it, best in an optional field of its own, or none should. Now it depends on who wrote the note.

## How it is now

The name, if there is one, is the first sentence of the user note ("Lahntalbahn. One to two trains an hour."). `NOTES_STYLE.md` asks for it only as "What it is, where it has a name".

A rough count of the regular routes whose note starts with such a name, on 28 December 2026:

| Routes                                 | With a name |
| -------------------------------------- | ----------- |
| Germany, waiting for approval (Hessen) | 30 of 119   |
| Germany, approved                      | 22 of 1,272 |
| Austria                                | 28 of 268   |

So Hessen stands out, and lines elsewhere that surely have a name don't give it. The other countries weren't counted.

## What it could be

- **An optional field in Europe.** The column is there: Japan's routes have `name`, and `other_names` for a route on several lines. Japan requires it (`hasRouteNames` in `src/lib/shared/regions.ts`), and Europe neither shows nor accepts it.
- `hasRouteNames` is a yes or no that means three things: the field is shown, it is required, and the popups lead with it. Europe would need the first alone, with From - To still leading.
- The search for lines on the map (`searchMapByName`) works by the same flag, so that "Lahntalbahn" could be found and highlighted.
- The names already in the notes move to the field, and `NOTES_STYLE.md` then keeps them out of the notes.

## To decide first

- **What counts as a name.** Names in common use, yes. Whether also descriptions such as "Bahnstrecke Friedberg - Mücke", which only repeat the ends, probably not.
- **Heritage lines**, whose name is often the operator's as well (Hessencourrier).
- **Which language**, where a line has a name in two.
- **Where the names come from:** OSM has a name on much of the track, and Wikipedia has lists of lines by country. Neither has been tried for this.
- **When:** best once Europe's routes are finished, in one pass over all countries, together with the line numbers (`LINE_NUMBERS_IDEA.md`). Until then the notes stay as they are.
