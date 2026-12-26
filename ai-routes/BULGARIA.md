# Bulgaria

Read with `README.md` and `BRIEF.md`. EGTRE's pages on the country are in `data/egtre/pages/`, last edited in December 2026.

Made in one session, as a whole, on 26 December 2026: 76 routes. Leftover track is in `BG.track-notes.json`.

## The timetable

- `data/gtfs/bg` is made by `tools/bulgarianFeed.mts` from two feeds. One has the whole timetable year of BDZ, the other all operators for a month (to 24 January 2027).
- **Ivkoni Express** took over 9 routes from BDZ on 13 December 2026. The year's feed lacks its trains, so they are carried on from the month's by day of the week. The number of trains was checked against its site, https://ivkoni-express.com/razpisaniya/.
- Buses are left out. The midday trains Voluyak - Dragoman are buses on some days, for the works on that line.
- **January 2027 isn't typical:** the works at the main station of Sofia (until 19 March 2027) move or cut short many trains. The notes go by April and October.

## Where lines are split

- **Mezdra [junction] and Mezdra yug**: the triangle west of Mezdra, whose third side has three trains each way between Sofia and Vidin. No switch joins the two tracks at the junction in OSM, so the ends lie straight across from each other.
- **Plovdiv [junction]**, 3.6 km from Plovdiv, where the lines to Krumovo and Skutare part.
- **Stolnik [junction]**, 3.8 km from Stolnik, where the lines to Kazichene and Iliyantsi part, **Radomir [junction]**, 3.8 km from Radomir (Kyustendil and General Todorov), and **Shumen [junction]**, 2.7 km from Shumen (Gorna Oryahovitsa and Komunari; the tracks spread from there and the ways part at 3.3 km). No switch there either. Only one line goes on from each of the three stations, so its route begins at the junction and none ends at the station (decided on 26 December 2026).
- **Harmanli**: every train goes by the station, and a shorter line passes it. Without an end there, every path takes the shorter one (as at Ćuprija in Serbia).
- **Pernik razpredelitelna, Yasen**: trains reverse there.
- **Not split**: Dimitrovgrad, where the lines run side by side on tracks of their own for only 2.3 km.
- **Ruse**: not split, as trains run through to Ruse Razpredelitelna and no other line leaves.
- **Brusartsi**: the three lines share one track. The one beside it is a dead end to the south, and there the line to Lom would cross the one to Vidin.
- **Sofia**: the southern platform tracks have no way out to the north in OSM during the works, so the routes end on tracks that do.
- **`lab todo` still lists** the link to Kapıkule, links past Harmanli, Lesicheri and Zverino whose track the timetable data takes another way, and short ends and platform tracks at stations.
- **`lab check` still lists** as split for nothing: Harmanli.

## No routes for

- **Svilengrad - Kapıkule**: one night train a day, Sofia - Istanbul. Türkiye is not on the map, and no train stops at Kapitan Andreevo. The domestic trains run to Svilengrad, so the route ends there and not at Harmanli.
- **The borders** at Kalotina, Kulata, Kardam and Ormenio.
- **Nova Zagora - Simeonovgrad**: diverted trains only, last until 30 September 2025.
- **Dupnitsa - Bobov dol** (closed in December 2017), **Kalotina - Stanyantsi** (2002), and the freight lines Razmenna - Batanovtsi, Voluyak - Iliyantsi and Vidin - Koshava.
- **The curves Kurilo - Svetovrachene and RP Musachevo - Yana**: the fast trains between Sofia and Varna, Vidin or Ruse left them after the accident of 15 January 2025, by EGTRE alone. Notes only, so the lines are not split there (decided on 26 December 2026).
- **The avoiding line at Harmanli**: the Optima Express alone.
- **The children's railways** at Plovdiv and Kardzhali, which our map doesn't have.
- No heritage railway was found, in EGTRE, the atlas or web searches. The retro trains run on lines with regular trains.
- **Unexplained:** 1 km of narrow-gauge track at Kosti, and the railway of the salt works at Burgas, where a tourist train was once planned.

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note, or none yet:

- **December 2027:** do trains run over the border at Kalotina or Kulata? Do fast trains use the two curves near Sofia again? Are the new lines past Chirpan and Svoboda open?
