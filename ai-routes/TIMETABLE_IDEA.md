# Idea: log a ride by finding the train

Written down on 23 December 2026. Not decided, nothing built.

The timetables collected for the AI's routes (`data/gtfs/`) could let a user find the train they took, with its number and departure time, instead of entering only from and to. The goal is "find my train and log it", not an A-to-B planner with connections, which others do well.

## How it would work

1. The user picks a date and a station, sees the departures, picks the train and where they got off.
2. The train's stops go to the Journey Planner as via stations, and the plan goes to the Route Logger as it does now.

The stops settle which way the train went, so this should beat plain from/to. Expresses with few stops stay ambiguous, as they are today.

## What is there already

- The feeds hold train numbers, stops, times and running dates.
- `lab init` matches the links between consecutive stops to the track (`tt_link`).
- The planner takes via stations and trims the end routes to the stretch travelled. Its limit of 10 (`MAX_VIA_STATIONS`) would have to be raised or bypassed.
- Size is no worry: Poland's 30 days are about 20,000 trips and 375,000 stop times.

## What is missing

- **History, the main problem.** People log past rides, and feeds only look forward (Poland's covers 30 days). Renewing a feed overwrites it, so old versions are only in the git history of `data/`, with gaps between renewals.
- **Coverage.** Usable feeds so far: Estonia, Latvia, Lithuania, Poland, Portugal, and Italy (Trenitalia only). Great Britain is only a PDF of unusual services. Many other countries publish open timetables, but expect gaps, especially in the Balkans (not looked up yet).
- **Times in the database.** `lab init` keeps only stop patterns and trains a day, and drops them on every run. This would need tables and an import of its own.
- **Data quality.** Some replacement buses are listed as trains, Italy has no excursions, and late changes show only if the feed is fetched often.
- **Licences.** The feeds are other people's data, kept in a private repo. Check the terms of each before any public use.

## Steps

1. **An archive of the feeds:** a small scheduled job that saves each one, daily or weekly. It is cheap, and the only part that can't be made up for later: every week without it is a week of trains that can't be looked up.
2. **A prototype on Poland**, once Europe's routes are live: its feed has every operator and the train numbers.
3. **More countries, one at a time.** From/to stays for older rides and for places without a feed.

For rides from before the archive, a current train on the same line could serve as a template: the right route, but not necessarily the right time.

## To decide

- Whether to start the archive now, ahead of the rest, and where it runs and is kept.
