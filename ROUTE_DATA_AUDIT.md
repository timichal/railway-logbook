# Route data audits: Japan

Findings from audits of Japan's routes that were reviewed and **accepted as they are**. The audit itself is the `route-audit` skill (`.claude/skills/route-audit/SKILL.md`, over `npm run auditRoutes`). A later audit reports only what is new here, or what has grown. Label conventions are in `CLAUDE.md` ("Route labels"). Europe's routes are made and audited by the AI (`ai-routes/BRIEF.md`).

## Accepted overlaps between valid routes (2026-11-14)

- **Watarase Keikoku Line: Aioi → Kiryū** and **Ryōmō Line: Isesaki → Kiryū** (1.35 km): a pathfinder artefact, tolerable.
- **Hitahikosan Line: Jōno → Tagawa-Ita** and **Tagawa Line: Tagawa-Ita → Yukuhashi** (1 km): really shared single track.
- Overlaps of 0.7 km or less at stations and junctions are normal.

## Two routes between the same points (2026-11-15)

- **Port Island Line: Naka-Kōen → Shimin Hiroba** exists twice, once direct (1.1 km) and once around the loop via Kita-Futō (2.5 km). Trains take the direct line in one direction and the loop in the other.
- The same From → To on two differently named lines (a Shinkansen and the main line, JR and a private or third-sector line beside it) is two parallel lines, not a duplicate.

## Checked and fine

- **Sasebo → Imari** (Matsuura Railway) is 80.7 km for 18 km in a straight line: the line goes around the peninsula.
- More detours that follow the line itself (2026-11-27, checked by the stations along them): the **Yurikamome**, **Uchibō Line**, **Kisei Main Line**, **Ibusuki Makurazaki Line** and **Kōya Line**.
- **Uozu** (魚津, うおづ) has no macron (2026-12-03). OSM's "Uōzu" is a wrong romanization: u + o is not a long ō.
- **Inō / Ino** and **Narutō / Naruto** are four different stations (居能 / 井野, 成東 / 鳴門).
- **Tokyo** is written without macrons (2026-11-27), an exception to the macron rule for now, as JR spells it.
- Endpoints with no OSM station nearby (2026-11-15), probably stations missing from OSM, which is common. Not checked one by one: **Tenjimbashisuji Rokuchōme**, **Kira-Yoshida**, **Kannoura**, **Kōiki-kōen-mae**, **Torokko Kameoka**.
- **"Seasonal" is fine in Japan** (2026-11-27), which tags its own way.
- Stations shared by a metro and trains (2026-11-16) are in OSM, but `pruneData` drops a `subway=yes` station whose `station` tag lists `subway` alone (`isMetroOnlyStation`). **Oshiage**, **Sengakuji**, **Kotake-Mukaihara**, **Misasagi**, **Kaizuka** and **Meinohama** are tagged that way (fix in OSM: `station=train;subway`). **Akaike** is a shared station too, not checked.
