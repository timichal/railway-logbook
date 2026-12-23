# Poland, one voivodeship at a time

Read with `README.md` and `BRIEF.md`. EGTRE's three pages on Poland are in `data/egtre/pages/`.

| Voivodeship                                                                                                                                                                                                                                                                                       | State                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Podlaskie (`PL-20`), Warmińsko-mazurskie (`PL-28`), Pomorskie (`PL-22`), Zachodniopomorskie (`PL-32`), Kujawsko-pomorskie (`PL-04`), Mazowieckie (`PL-14`), Lubelskie (`PL-06`), Podkarpackie (`PL-18`), Świętokrzyskie (`PL-26`), Łódzkie (`PL-10`), Wielkopolskie (`PL-30`), Lubuskie (`PL-08`) | Done and approved                |
| **Dolnośląskie (`PL-02`)**                                                                                                                                                                                                                                                                        | Next, agreed on 23 December 2026 |
| Śląskie (`PL-24`), Małopolskie (`PL-12`), Opolskie (`PL-16`)                                                                                                                                                                                                                                      | To do                            |

## Starting one

1. Fetch its border into `data/areas/` and renew the timetable, which covers 30 days. Then `lab init PL ai-routes/data/gtfs/pl <area>`.
2. Start its lines at the open ends below.
3. Look through the trips of TurKol (turkol.pl) of the last years: it sells tickets for excursion trains over lines without other passenger trains.

## Open ends

Lines crossing a border were made whole. The next line starts at the same point if it continues the one named here, and on the next track if it leaves the same way.

| End                 | Point             | The line that ends there                                                     |
| ------------------- | ----------------- | ---------------------------------------------------------------------------- |
| **Dolnośląskie**    |                   |                                                                              |
| Głogów              | 16.08004,51.66991 | from Leszno and Zielona Góra, track 7                                        |
| Głogów              | 16.07975,51.66948 | from Żagań, the southernmost main track                                      |
| Rokitki             | 15.89335,51.33551 | from Żagań, the northern main track                                          |
| Węgliniec           | 15.22293,51.28995 | from Jankowa Żagańska, the southern main track                               |
| Wrocław Mikołajów   | 16.99842,51.11630 | from Leszno, track 1                                                         |
| Grabowno Wielkie    | 17.40341,51.34321 | from Krotoszyn, the western main track                                       |
| Grabowno Wielkie    | 17.40354,51.34324 | from Ostrów Wielkopolski, the eastern main track                             |
| **Opolskie**        |                   |                                                                              |
| Kluczbork           | 18.20125,50.97114 | from Kępno, the westernmost main track                                       |
| **Śląskie**         |                   |                                                                              |
| Herby Nowe          | 18.85461,50.74730 | from Wieluń, the western one of the two tracks by the station's dot          |
| Herby Nowe          | 18.85475,50.74734 | from Kłobuck, the eastern one                                                |
| Częstochowa         | 19.12130,50.80842 | from Radomsko, the easternmost main track                                    |
| Koniecpol           | 19.70002,50.77644 | from Włoszczowa, northern main track                                         |
| Koniecpol           | 19.70006,50.77635 | from Kozłów, southern main track                                             |
| Zawiercie           | 19.42334,50.48066 | the central main line, the easternmost main track                            |
| **Małopolskie**     |                   |                                                                              |
| Kozłów              | 20.01235,50.47550 | from Sędziszów, western main track                                           |
| Kozłów              | 20.01243,50.47548 | from the central main line, the middle main track                            |
| Tarnów              | 20.97512,50.00527 | from Dębica, the southern one of the two main tracks                         |
| Gorlice Zagórzany   | 21.19540,49.69413 | from Jasło, on the main track. The next one south is for the line to Gorlice |

## Seen on the way

Nothing at the moment.

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note, or say more than the route does:

- **January 2027:** are the closed tracks Warszawa Centralna - Warszawa Wschodnia still in OSM? If not, that route goes under repair, and the suburban line by Warszawa Śródmieście gets a route of its own.
- **March 2027:** when the diversions by the curve Idzikowice - Radzice end on the 13th, the notes of Radzice [junction] - Radom Południowy and Łachów [junction] - Idzikowice [junction] change with it.
- **March 2027:** when the works at Krzyż end on the 13th, does any train still use the link between its platforms?
- **May 2027:** does TurKol run again on the links with a note at Kiekrz, Kobylnica and Luboń koło Poznania, and do shuttle trains run Wolsztyn - Świętno? Each had trains in one year only.
- **May 2027:** does the excursion train Nieśpieszny run again over the curves at Lublin and Rejowiec? Does TurKol run Chmielów - Machów, Żurawica - Hurko and the curve at Przemyśl Bakończyce? Does the narrow-gauge railway run Starachowice - Lipie?
- **May 2027:** does TurKol run again Łagów - Sieniawa Lubuska, Skwierzyna - Rokitno, Międzyrzecz - Trzemeszno Lubuskie and Kostrzyn - Dębno Lubuskie? Each had one trip, in April 2025. Are there excursions again Przewóz - Jankowa Żagańska, Bieniów - Żagań and Nietoperek - Międzyrzecz? The last ones ran in 2025.
- **January 2028:** the west to east curve at Zagórz, together with Krosno - Zagórz - Ustrzyki Dolne.
