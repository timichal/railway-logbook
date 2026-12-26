import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  endStretch,
  isWholeRoute,
  mergeStops,
  type RouteStop,
  type RouteStops,
  routeEndNames,
  type StretchClick,
  startStretch,
} from "@/lib/shared/routeStops";

type Point = [number, number];

const stop = (
  name: string,
  fraction: number,
  coordinates: Point,
  stationId: string | null = null,
): RouteStop => ({ stationId, name, fraction, coordinates });

// Three routes meeting at a junction, as at Radomir: one from the west, one from the
// south, and the one that runs on north through the station
const J: Point = [23.0, 42.5];
const west: RouteStops = {
  track_id: 1,
  length_km: 50,
  stops: [stop("Kyustendil", 0, [22.7, 42.3], "10"), stop("Radomir [junction]", 1, J)],
};
const south: RouteStops = {
  track_id: 2,
  length_km: 40,
  stops: [stop("Radomir [junction]", 0, J), stop("Dupnitsa", 1, [23.1, 42.2], "20")],
};
const radomir = stop("Radomir", 0.2, [23.0, 42.53], "30");
const north: RouteStops = {
  track_id: 3,
  length_km: 20,
  stops: [
    stop("Radomir [junction]", 0, J),
    radomir,
    stop("Batanovtsi", 0.6, [23.0, 42.58], "31"),
    stop("Pernik", 1, [23.05, 42.61], "32"),
  ],
};
const routes = [west, south, north];

const click = (
  point: Point,
  trackIds: number[],
  stationId: string | null = null,
): StretchClick => ({ point, trackIds, stationId });

describe("picking a stretch", () => {
  test("the second click settles which of the routes at a junction was meant", () => {
    const start = startStretch(click(J, [1, 2, 3]), routes);
    assert.ok(start);
    const picked = endStretch(start, click([23.001, 42.531], [3]));
    assert.deepEqual(picked, { trackId: 3, from: north.stops[0], to: radomir });
  });

  test("either end first gives the same stretch", () => {
    const start = startStretch(click(radomir.coordinates, [3], "30"), routes);
    assert.ok(start);
    const picked = endStretch(start, click(J, [1, 2, 3]));
    assert.deepEqual(picked, { trackId: 3, from: north.stops[0], to: radomir });
  });

  test("a station clicked is the stop meant, even beside the line or nearer another", () => {
    const start = startStretch(click(J, [1, 2, 3]), routes);
    assert.ok(start);
    const picked = endStretch(start, click([23.0, 42.56], [], "30"));
    assert.ok(picked && picked !== "same");
    assert.equal(picked.to, radomir);
  });

  test("the same stop twice calls it off, and a route elsewhere starts afresh", () => {
    const start = startStretch(click(radomir.coordinates, [3], "30"), routes);
    assert.ok(start);
    assert.equal(endStretch(start, click([23.0, 42.529], [3])), "same");
    assert.equal(endStretch(start, click([22.8, 42.4], [1])), null);
  });

  test("two stations side by side are one place", () => {
    const beside = stop("Dentetsu-Radomir", 0.203, [23.0, 42.531], "33");
    const start = startStretch(click(radomir.coordinates, [3], "30"), [
      { ...north, stops: [...north.stops, beside] },
    ]);
    assert.ok(start);
    assert.equal(endStretch(start, click(beside.coordinates, [3], "33")), "same");
  });

  test("nothing to start from off the lines", () => {
    assert.equal(startStretch(click(J, []), routes), null);
    assert.equal(startStretch(click(J, [9]), routes), null);
  });
});

describe("isWholeRoute", () => {
  test("a stretch leaving under 0.3km out is the whole route", () => {
    const stretch = (from: number, to: number) => ({
      trackId: 1,
      from: stop("A", from, J),
      to: stop("B", to, J),
    });
    assert.equal(isWholeRoute(stretch(0.01, 0.99), 10), true);
    assert.equal(isWholeRoute(stretch(0.01, 0.9), 10), false);
  });
});

describe("mergeStops", () => {
  const riga = stop("Rīga", 0, [24.12, 56.94]);
  const sigulda = stop("Sigulda [junction]", 1, [24.85, 57.15]);
  const central = stop("Rīgas Centrālā stacija", 0.001, [24.121, 56.941], "1");
  const zemitani = stop("Zemitāni", 0.1, [24.17, 56.97], "2");
  const near = stop("Sigulda", 0.999, [24.849, 57.149], "3");

  test("the station at an end is one stop with it, but a junction's is not", () => {
    assert.deepEqual(mergeStops([riga, sigulda], [central, zemitani, near], 50), [
      { ...riga, stationId: "1" },
      zemitani,
      near,
      sigulda,
    ]);
  });

  test("the station named as the end is taken before a nearer one", () => {
    const tram = stop("Tram stop", 0.0005, [24.12, 56.94], "4");
    const same = stop("Riga", 0.002, [24.122, 56.941], "5");
    assert.deepEqual(mergeStops([riga, sigulda], [tram, same], 50), [
      { ...riga, stationId: "5" },
      tram,
      sigulda,
    ]);
  });

  test("the line at a terminus and then its station call the stretch off", () => {
    const stops = mergeStops([riga, sigulda], [central, zemitani, near], 50);
    const start = startStretch(click(riga.coordinates, [7]), [
      { track_id: 7, length_km: 50, stops },
    ]);
    assert.ok(start);
    assert.equal(endStretch(start, click(central.coordinates, [7], "1")), "same");
  });
});

describe("routeEndNames", () => {
  test("goes by the stations nearby where the labels are the other way round", () => {
    const names = (first: string[], last: string[]) =>
      routeEndNames("Radomir [junction]", "Pernik", { first, last });
    assert.deepEqual(names([], ["Pernik"]), ["Radomir [junction]", "Pernik"]);
    assert.deepEqual(names(["Pernik"], []), ["Pernik", "Radomir [junction]"]);
    assert.deepEqual(names([], []), ["Radomir [junction]", "Pernik"]);
  });
});
