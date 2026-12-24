# Greece

Read with `README.md` and `BRIEF.md`. EGTRE's pages on the country are in `data/egtre/pages/`, last edited in November 2026.

Made in one session, as a whole, on 24 December 2026: 22 routes, 1 of them inactive and 1 with incomplete track. All were approved that day. Leftover track is in `GR.track-notes.json`.

## The timetable

There is no feed. `data/gtfs/gr` was typed in on 24 December 2026 from the tables of Hellenic Train (https://www.hellenictrain.gr, a page for each part of the country, with PDFs), for `lab todo` and the train counts only. The trains, their days and the times at both ends are real. **The times at the stations on the way are made up**: don't quote them. It is entered as valid for the whole timetable year, but the operator changes it at any time.

**Many tables are for buses.** The operator lists the buses in place of trains beside the trains, and in the journey planner they have a number with "C" before it and "(ΛΕΩΦ)" after it. EGTRE's list of reopened lines (General Information, December 2023) is out of date for several of them: its page "Lines with Obscure or Sparse passenger services" and the operator are right.

## Where lines are split

- **Sidirodromiko Kentro Acharnon [junction]**, 1.1 km north of Kato Acharnai: the trains from Ano Liosia and from Athina to the airport meet there. The lines there form a triangle, so `lab check` lists crossings.
- **Kato Acharnai**: the lines to Zefyri, Oinoi and the airport each have a track of their own from there.
- **Nea Magnisia [junction]**: the lines to Platy and Serrai part there. The line to Eidomeni, which has only a note, leaves the one to Serrai further north.
- **Palaiofarsalos**: only two routes in use meet there. The inactive line to Kalambaka is the reason for the split.
- **Leianokladi, Tithorea and Alexandroupoli** have no split, as the lines to Stylida, over Bralos and to Drama have only notes.
- **Kiato** has no split, though every passenger changes there: the electric trains from Peiraias end and the diesel ones to Aigio start. The line goes on, and no other leaves it.

## Borders

No passenger train crosses a border. Ormenio is the only end near one that has trains, at 26.212598,41.728227. The lines to Eidomeni, Promachonas, Svilengrad and Neos Kafkasos have notes.

## No routes for

- **Larisa - Volos**: no trains since September 2023. OSM has the line as under construction, so it isn't on the map.
- **Lines with buses and no date for the trains' return** (decided on 24 December 2026): Kaminia - Kato Achaia, Serrai - Drama - Alexandroupoli, Leianokladi - Stylida, and the old line over Bralos (Leianokladi - Tithorea).
- **Rio - Agios Vasileios**: buses since May 2018, and part of the new line Aigio - Patra, which isn't open.
- **Kalamata**: a Santa train on 31 December 2025 and an association's train in June 2026. None with tickets for anyone was found for December 2026.
- **Museum railways**: Attica (Kalyvia, Keratea) and Thessaly (Velestino - Aerino) have notes. The old line through Tempi has draisines now and then, the last found on 2 November 2025, and isn't on the map.
- **Small tracks of parks and hotels** in Volos and Corfu, on Rhodes and at Nea Vrasna: miniature or on display, and not on the map.

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note:

- **June 2027:** is Isthmos - Loutraki open?
- **July 2027:** do trains run Larisa - Volos? With a route there, Palaiofarsalos - Platy is split at Larisa.
- **December 2027:** do trains run again to Kato Achaia, Drama, Alexandroupoli from the west, or Stylida, or over Bralos? With a route to one of the last three, the line it leaves is split again: at Alexandroupoli at 25.8961653,40.848714, over Bralos at 22.372545,38.8905056 and 22.7179469,38.6083041. Is the new line Aigio - Rio open? Do trains for anyone run at Kalamata, or on the museum railways of Attica, Thessaly and Tempi?
