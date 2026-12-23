# Poland, one voivodeship at a time

Read with `README.md` and `BRIEF.md`. EGTRE's three pages on Poland are in `data/egtre/pages/`.

| Voivodeship                                                                                                                                                                                                                                                                                                                                                          | State              |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| Podlaskie (`PL-20`), Warmińsko-mazurskie (`PL-28`), Pomorskie (`PL-22`), Zachodniopomorskie (`PL-32`), Kujawsko-pomorskie (`PL-04`), Mazowieckie (`PL-14`), Lubelskie (`PL-06`), Podkarpackie (`PL-18`), Świętokrzyskie (`PL-26`), Łódzkie (`PL-10`), Wielkopolskie (`PL-30`), Lubuskie (`PL-08`), Dolnośląskie (`PL-02`), Opolskie (`PL-16`), Małopolskie (`PL-12`) | Done and approved  |
| **Śląskie (`PL-24`)**                                                                                                                                                                                                                                                                                                                                                | Next, the last one |

## Starting one

1. Fetch its border into `data/areas/` and renew the timetable, which covers 30 days. Then `lab init PL ai-routes/data/gtfs/pl <area>`.
2. Start its lines at the open ends below.
3. Look through the trips of TurKol (turkol.pl) of the last years: it sells tickets for excursion trains over lines without other passenger trains.

## Open ends

Lines crossing a border were made whole. The next line starts at the same point if it continues the one named here, and on the next track if it leaves the same way.

| End                        | Point             | The line that ends there                                                      |
| -------------------------- | ----------------- | ----------------------------------------------------------------------------- |
| **Śląskie**                |                   |                                                                               |
| Herby Nowe                 | 18.85461,50.74730 | from Wieluń, the western one of the two tracks by the station's dot           |
| Herby Nowe                 | 18.85475,50.74734 | from Kłobuck, the eastern one                                                 |
| Częstochowa                | 19.12130,50.80842 | from Radomsko, the easternmost main track                                     |
| Koniecpol                  | 19.70002,50.77644 | from Włoszczowa, northern main track                                          |
| Koniecpol                  | 19.70006,50.77635 | from Kozłów, southern main track                                              |
| Zawiercie                  | 19.42334,50.48066 | the central main line, the easternmost main track                             |
| Lubliniec                  | 18.69091,50.67248 | from Opole Główne, the southernmost main track                                |
| Lubliniec                  | 18.69102,50.67255 | from Kluczbork, the next track to the north                                   |
| Gliwice Łabędy             | 18.62209,50.34005 | from Kędzierzyn-Koźle, the western one of the two                             |
| Gliwice Łabędy             | 18.62264,50.34042 | from Opole Groszowice, by Strzelce Opolskie                                   |
| Turze [junction]           | 18.29361,50.17146 | from Stare Koźle [junction]. The lines to Racibórz and Rybnik both start here |
| Dąbrowa Górnicza Wschodnia | 19.31128,50.30332 | from Bukowno, the southern one of the two main tracks                         |
| Jaworzno Szczakowa         | 19.29757,50.24630 | from Bukowno, northern main track                                             |
| Jaworzno Szczakowa         | 19.29752,50.24620 | from Trzebinia, southern main track                                           |
| Mysłowice                  | 19.14153,50.23774 | from Oświęcim, western main track                                             |
| Czechowice-Dziedzice       | 19.00732,49.91555 | from Oświęcim. The next track south is for the line to Bielsko-Biała          |
| Bielsko-Biała Główna       | 19.04547,49.82988 | from Kalwaria Zebrzydowska, east of the main tracks                           |
| Żywiec                     | 19.18560,49.67916 | from Sucha Beskidzka. The next track west is for the main line                |

## Seen on the way

For **Śląskie**, from the work on Opolskie:

- Toszek Północ - Rudziniec Gliwicki: diverted long-distance trains used it from 8 to 30 March 2026. That use ended this year, so a hidden route.
- Zawadzkie - Tarnowskie Góry has a note as far as the border. Passenger trains ran to Kielcza until June 2017, and TurKol excursions over the whole line in May 2021 and May 2022.
- The notes of Racibórz - Baborów and Pietrowice Wielkie - Kietrz cover only the track in Opolskie. TurKol ran there on 1 May 2022.
- The sand railway at Kotlarnia goes on into Śląskie.
- The narrow-gauge railways at Rudy and Bytom - Miasteczko Śląskie are on the atlas's map 77.

From the work on Małopolskie:

- Long-distance trains Bielsko-Biała / Żywiec - Tychy - Warszawa go by Katowice Kostuchna, Katowice Muchowiec, Sosnowiec Dańdówka, Sosnowiec Porąbka and Dorota [junction] to Dąbrowa Górnicza Ząbkowice, up to 4 pairs a day in the timetable of 2027.
- Dorota [junction] - Dąbrowa Górnicza Wschodnia - Łazy: diverted night trains Zakopane - Gdynia from 24 to 26 February 2026 only, so hidden routes, split at Dąbrowa Górnicza Wschodnia.
- Without passenger trains, so notes: the line avoiding Sosnowiec Kazimierz to Sosnowiec Maczki (last used in 2021) and the curve at Mysłowice from Sosnowiec Jęzor towards Oświęcim.
- Trains Petrovice u Karviné - Oświęcim go by Zebrzydowice and Czechowice-Dziedzice.

## To look at again

The routes carry their own dates: `lab rechecks`. These are for track that has only a note, or say more than the route does:

- **January 2027:** are the closed tracks Warszawa Centralna - Warszawa Wschodnia still in OSM? If not, that route goes under repair, and the suburban line by Warszawa Śródmieście gets a route of its own.
- **March 2027:** when the diversions by the curve Idzikowice - Radzice end on the 13th, the notes of Radzice [junction] - Radom Południowy and Łachów [junction] - Idzikowice [junction] change with it.
- **March 2027:** when the works at Krzyż end on the 13th, does any train still use the link between its platforms?
- **May 2027:** does TurKol run again on the links with a note at Kiekrz, Kobylnica and Luboń koło Poznania, and do shuttle trains run Wolsztyn - Świętno? Each had trains in one year only.
- **May 2027:** does the excursion train Nieśpieszny run again over the curves at Lublin and Rejowiec? Does TurKol run Chmielów - Machów, Żurawica - Hurko and the curve at Przemyśl Bakończyce? Does the narrow-gauge railway run Starachowice - Lipie?
- **May 2027:** does TurKol run again Łagów - Sieniawa Lubuska, Skwierzyna - Rokitno, Międzyrzecz - Trzemeszno Lubuskie and Kostrzyn - Dębno Lubuskie? Each had one trip, in April 2025. Are there excursions again Przewóz - Jankowa Żagańska, Bieniów - Żagań and Nietoperek - Międzyrzecz? The last ones ran in 2025.
- **May 2027:** does TurKol run again over the freight line Kraków Mydlniki - Kraków Batowice and the curve Kraków Przylasek - Węgrzce Wielkie (each in 2025 only), and over the direct line Kraków Podgórze - Kraków Płaszów (last in 2024)?
- **May 2027:** do KSK Wrocław and TurKol run again over the freight links of Wrocław that last had trains in 2025 (Wrocław Kuźniki - Wrocław Gądów, the links at Wrocław Popowice, Iwiny - Wrocław Brochów), past Legnica from Miłkowice, over the curve at Świdnica and to Głogów Towarowy?
- **December 2027:** which lines of Dolnośląskie have trains again? Kłodzko Nowe - Stronie Śląskie is due then. Mysłakowice - Kowary, Chocianów - Przemków, Kobierzyce - Piława Górna and Legnica - Złotoryja are being rebuilt or finished without a date. Each has a note.
- **January 2028:** the west to east curve at Zagórz, together with Krosno - Zagórz - Ustrzyki Dolne.
