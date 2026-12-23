# Poland, one voivodeship at a time

Read with `README.md` and `BRIEF.md`. EGTRE's three pages on Poland are in `data/egtre/pages/`.

| Voivodeship                                                                                                                                                                                                                                                                                                               | State             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Podlaskie (`PL-20`), Warmińsko-mazurskie (`PL-28`), Pomorskie (`PL-22`), Zachodniopomorskie (`PL-32`), Kujawsko-pomorskie (`PL-04`), Mazowieckie (`PL-14`), Lubelskie (`PL-06`), Podkarpackie (`PL-18`), Świętokrzyskie (`PL-26`), Łódzkie (`PL-10`), Wielkopolskie (`PL-30`), Lubuskie (`PL-08`), Dolnośląskie (`PL-02`) | Done and approved |
| Śląskie (`PL-24`), Małopolskie (`PL-12`), Opolskie (`PL-16`)                                                                                                                                                                                                                                                              | To do             |

## Starting one

1. Fetch its border into `data/areas/` and renew the timetable, which covers 30 days. Then `lab init PL ai-routes/data/gtfs/pl <area>`.
2. Start its lines at the open ends below.
3. Look through the trips of TurKol (turkol.pl) of the last years: it sells tickets for excursion trains over lines without other passenger trains.

## Open ends

Lines crossing a border were made whole. The next line starts at the same point if it continues the one named here, and on the next track if it leaves the same way.

| End               | Point             | The line that ends there                                                     |
| ----------------- | ----------------- | ---------------------------------------------------------------------------- |
| **Opolskie**      |                   |                                                                              |
| Kluczbork         | 18.20125,50.97114 | from Kępno, the westernmost main track                                       |
| Kluczbork         | 18.20076,50.97101 | from Oleśnica, the next track to the west                                    |
| Brzeg             | 17.47090,50.85292 | from Wrocław                                                                 |
| Nysa              | 17.34202,50.47766 | from Kamieniec Ząbkowicki                                                    |
| Opole Główne      | 17.92735,50.66210 | from Biskupice Oławskie, by Jelcz-Laskowice                                  |
| **Śląskie**       |                   |                                                                              |
| Herby Nowe        | 18.85461,50.74730 | from Wieluń, the western one of the two tracks by the station's dot          |
| Herby Nowe        | 18.85475,50.74734 | from Kłobuck, the eastern one                                                |
| Częstochowa       | 19.12130,50.80842 | from Radomsko, the easternmost main track                                    |
| Koniecpol         | 19.70002,50.77644 | from Włoszczowa, northern main track                                         |
| Koniecpol         | 19.70006,50.77635 | from Kozłów, southern main track                                             |
| Zawiercie         | 19.42334,50.48066 | the central main line, the easternmost main track                            |
| **Małopolskie**   |                   |                                                                              |
| Kozłów            | 20.01235,50.47550 | from Sędziszów, western main track                                           |
| Kozłów            | 20.01243,50.47548 | from the central main line, the middle main track                            |
| Tarnów            | 20.97512,50.00527 | from Dębica, the southern one of the two main tracks                         |
| Gorlice Zagórzany | 21.19540,49.69413 | from Jasło, on the main track. The next one south is for the line to Gorlice |

## Seen on the way

For **Opolskie**, the next one. Its border is in `data/areas/PL-16.geojson`, and `lab init` still has to be run for it. From search results of 23 December 2026, to be confirmed:

- Nysa - Głuchołazy Miasto has trains every day since 13 December 2026, no longer at weekends alone. The Czech trains Jeseník - Krnov use the track Głuchołazy - border.
- KSK Wrocław ran retro trains to Nysa and Głuchołazy in August 2025, June 2026 and October 2026, the last one by Prudnik too.
- TurKol ran Prudnik - Krapkowice in 2020 and 2021. Nothing later found.
- Racibórz - Głubczyce - Racławice Śląskie is to be rebuilt (Kolej Plus), with no contract as of March 2025.
- EGTRE's sections "Kędzierzyn-Koźle" (three ways to Stare Koźle, and an avoiding curve in use until December 2026) and "Opole" (the by-pass, last used in March 2025).
- Preserved track in OSM: Staniszczańska Kolej Drezynowa (rail trolleys, line 175), a miniature railway at 18.24763,50.38237. No narrow-gauge railway with trains found.

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note, or say more than the route does:

- **January 2027:** are the closed tracks Warszawa Centralna - Warszawa Wschodnia still in OSM? If not, that route goes under repair, and the suburban line by Warszawa Śródmieście gets a route of its own.
- **March 2027:** when the diversions by the curve Idzikowice - Radzice end on the 13th, the notes of Radzice [junction] - Radom Południowy and Łachów [junction] - Idzikowice [junction] change with it.
- **March 2027:** when the works at Krzyż end on the 13th, does any train still use the link between its platforms?
- **May 2027:** does TurKol run again on the links with a note at Kiekrz, Kobylnica and Luboń koło Poznania, and do shuttle trains run Wolsztyn - Świętno? Each had trains in one year only.
- **May 2027:** does the excursion train Nieśpieszny run again over the curves at Lublin and Rejowiec? Does TurKol run Chmielów - Machów, Żurawica - Hurko and the curve at Przemyśl Bakończyce? Does the narrow-gauge railway run Starachowice - Lipie?
- **May 2027:** does TurKol run again Łagów - Sieniawa Lubuska, Skwierzyna - Rokitno, Międzyrzecz - Trzemeszno Lubuskie and Kostrzyn - Dębno Lubuskie? Each had one trip, in April 2025. Are there excursions again Przewóz - Jankowa Żagańska, Bieniów - Żagań and Nietoperek - Międzyrzecz? The last ones ran in 2025.
- **May 2027:** do KSK Wrocław and TurKol run again over the freight links of Wrocław that last had trains in 2025 (Wrocław Kuźniki - Wrocław Gądów, the links at Wrocław Popowice, Iwiny - Wrocław Brochów), past Legnica from Miłkowice, over the curve at Świdnica and to Głogów Towarowy?
- **December 2027:** which lines of Dolnośląskie have trains again? Kłodzko Nowe - Stronie Śląskie is due then. Mysłakowice - Kowary, Chocianów - Przemków, Kobierzyce - Piława Górna and Legnica - Złotoryja are being rebuilt or finished without a date. Each has a note.
- **January 2028:** the west to east curve at Zagórz, together with Krosno - Zagórz - Ustrzyki Dolne.
