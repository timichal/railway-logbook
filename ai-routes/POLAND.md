# Poland, one voivodeship at a time

Read with `README.md` and `BRIEF.md`. EGTRE's three pages on Poland are in `data/egtre/pages/`.

| Voivodeship                                                                                                                                                                                                                                          | State                            |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Podlaskie (`PL-20`), Warmińsko-mazurskie (`PL-28`), Pomorskie (`PL-22`), Zachodniopomorskie (`PL-32`), Kujawsko-pomorskie (`PL-04`), Mazowieckie (`PL-14`), Lubelskie (`PL-06`), Podkarpackie (`PL-18`), Świętokrzyskie (`PL-26`), Łódzkie (`PL-10`) | Done and approved                |
| **Wielkopolskie (`PL-30`)**                                                                                                                                                                                                                          | Next, agreed on 23 December 2026 |
| Śląskie (`PL-24`), Małopolskie (`PL-12`), Opolskie (`PL-16`), Dolnośląskie (`PL-02`), Lubuskie (`PL-08`)                                                                                                                                             | To do                            |

## Starting one

1. Fetch its border into `data/areas/` and renew the timetable, which covers 30 days. Then `lab init PL ai-routes/data/gtfs/pl <area>`.
2. Start its lines at the open ends below.
3. Look through the trips of TurKol (turkol.pl) of the last years: it sells tickets for excursion trains over lines without other passenger trains.

## Open ends

Lines crossing a border were made whole. The next line starts at the same point if it continues the one named here, and on the next track if it leaves the same way.

| End                   | Point             | The line that ends there                                                                     |
| --------------------- | ----------------- | -------------------------------------------------------------------------------------------- |
| **Wielkopolskie**     |                   |                                                                                              |
| Krzyż                 | 16.01953,52.87749 | from Stargard, track 1                                                                       |
| Piła Główna           | 16.74476,53.14260 | from Kalisz Pomorski and Wałcz, track 8, on its own curve into the station                   |
| Piła Główna           | 16.74477,53.14287 | from Szczecinek, track 1, and from Nakło nad Notecią                                         |
| Piła Główna           | 16.74482,53.14328 | from Chojnice                                                                                |
| Gołańcz               | 17.30564,52.94746 | from Kcynia                                                                                  |
| Gniezno               | 17.60322,52.52972 | from Kcynia                                                                                  |
| Gniezno               | 17.60324,52.52961 | from Inowrocław                                                                              |
| Barłogi               | 18.76798,52.21595 | from Kutno, northern main track                                                              |
| Barłogi               | 18.76800,52.21590 | from Poddębice, southern main track                                                          |
| Stary Staw [junction] | 17.81647,51.67827 | from Kalisz. It goes on to Ostrów Wielkopolski, and the avoiding curve to Biniew leaves here |
| Kępno, lower level    | 18.00142,51.29194 | from Wieluń, the southern one of the two tracks                                              |
| **Lubuskie**          |                   |                                                                                              |
| Kostrzyn              | 14.64701,52.59132 | from Szczecin, track 1                                                                       |
| **Śląskie**           |                   |                                                                                              |
| Herby Nowe            | 18.85461,50.74730 | from Wieluń, the western one of the two tracks by the station's dot                          |
| Herby Nowe            | 18.85475,50.74734 | from Kłobuck, the eastern one                                                                |
| Częstochowa           | 19.12130,50.80842 | from Radomsko, the easternmost main track                                                    |
| Koniecpol             | 19.70002,50.77644 | from Włoszczowa, northern main track                                                         |
| Koniecpol             | 19.70006,50.77635 | from Kozłów, southern main track                                                             |
| Zawiercie             | 19.42334,50.48066 | the central main line, the easternmost main track                                            |
| **Małopolskie**       |                   |                                                                                              |
| Kozłów                | 20.01235,50.47550 | from Sędziszów, western main track                                                           |
| Kozłów                | 20.01243,50.47548 | from the central main line, the middle main track                                            |
| Tarnów                | 20.97512,50.00527 | from Dębica, the southern one of the two main tracks                                         |
| Gorlice Zagórzany     | 21.19540,49.69413 | from Jasło, on the main track. The next one south is for the line to Gorlice                 |

## Seen on the way

- **Wielkopolskie:** TurKol ran Piła Główna - Mirosław Ujski on 28 April 2025. The inside curve at Kępno had trains from 30 August to 4 October 2026 and none in the timetable of 2027, and has no note yet. Kaliska Kolej Dojazdowa (narrow gauge) is there too.

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note, or say more than the route does:

- **January 2027:** are the closed tracks Warszawa Centralna - Warszawa Wschodnia still in OSM? If not, that route goes under repair, and the suburban line by Warszawa Śródmieście gets a route of its own.
- **March 2027:** when the diversions by the curve Idzikowice - Radzice end on the 13th, the notes of Radzice [junction] - Radom Południowy and Łachów [junction] - Idzikowice [junction] change with it.
- **May 2027:** does the excursion train Nieśpieszny run again over the curves at Lublin and Rejowiec? Does TurKol run Chmielów - Machów, Żurawica - Hurko and the curve at Przemyśl Bakończyce? Does the narrow-gauge railway run Starachowice - Lipie?
- **January 2028:** the west to east curve at Zagórz, together with Krosno - Zagórz - Ustrzyki Dolne.
