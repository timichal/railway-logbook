/**
 * The Journey Planner's form and its answer, held above the navigator.
 *
 * The planner is a modal, and a modal's own state goes with it: closing it to look at
 * the gold path on the map used to throw away the legs and the form, so adding that
 * path to the selection meant planning it twice. Here they outlive the screen, as the
 * web planner's do by living in a sidebar tab that is hidden rather than unmounted.
 *
 * **The search runs here too**, not in the screen. A search still running when the
 * modal is closed lands its answer here rather than in a component that is gone, and
 * "only the latest search may write" is one counter rather than one per mount.
 *
 * **The gold line belongs to the answer.** Whatever drops the answer — an edit to the
 * form, the non-JR switch, Clear, adding the routes to the selection — takes the
 * planner's highlight off the map with it, but only while the map is still showing
 * the planner's: a journey the logbook has pointed the map at since is not the
 * planner's to clear.
 *
 * **A found path is flown to**, with the box the planner sends back with it — when
 * the answer arrives, and again whenever the planner is reopened over it, as the
 * logbook's "Showing on the map" flies back. The map makes the move once it is in
 * view, so with this modal over it, on closing.
 *
 * **A station on the map goes straight into the form.** With the planner closed, from
 * its sheet's "Plan from here" / "Plan to here" / "Add as via" (`placeFromMap`), which
 * opens the planner. With the planner open, a tap on a station fills the planner's
 * **target slot** (`pickOnMap`), as a click fills the web planner's focused field:
 * the slot last tapped or typed into (`setActiveSlot`), else the first empty one —
 * From, the empty via rows, To — else To, so a full form re-plans to the station
 * tapped. The planner marks the target, so a tap never lands somewhere unseen. Once a
 * station completes the form the search runs by itself: picking two stations on the
 * map is the whole of asking for the path between them.
 *
 * **Whether the planner's sheet is up is kept here too** (`sheetOpen`): it covers only
 * half the map (`plannerSheet.ts`), so the map counts itself in view under it, fits
 * the path into what still shows, and raises its own sheets above it.
 *
 * Cleared on a region switch, as the web app's planner is: its stations and its
 * answer are the other region's. And when the session ends: the provider sits above
 * the auth guard, and the next account must not open the last one's plan.
 */
import { addedViasNotice, withAddedVias } from "@shared/addedVias";
import { hasOrdinaryNonRegular } from "@shared/regions";
import type { PlannerRoute, RouteBounds, Station } from "@shared/types";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as api from "@/api/endpoints";
import { useOnSessionEnd } from "@/auth/useOnSessionEnd";
import { useHighlight } from "@/logbook/HighlightContext";
import { useLayerPrefs } from "@/map/LayerPrefsContext";
import { useRegion } from "@/region/RegionContext";

/** Whose highlight on the map is the planner's (`Highlight.ownerKey`). */
const PLANNER_OWNER = "planner";

export interface PlannerForm {
  from: Station | null;
  to: Station | null;
  /**
   * A slot is created empty and filled afterwards, so the list carries nulls — the
   * same positional shape the web app's via rows have.
   */
  vias: (Station | null)[];
  /** Offered only where the region counts lines beyond Regular; on by default. */
  includeSpecial: boolean;
}

export interface PlannerResult {
  routes: PlannerRoute[];
  totalDistance: number;
  bounds: RouteBounds | null;
  /** Says which stations the planner put in as vias itself (`AddedVia`). */
  addedNotice: string | null;
}

export type PlannerEnd = "from" | "to" | "via";

/** A slot of the form: an end, or a via row by its index. */
export type PlannerSlot = "from" | "to" | number;

interface PlannerValue {
  form: PlannerForm;
  result: PlannerResult | null;
  error: string | null;
  searching: boolean;
  /** The planner's sheet is up, over the lower half of the map. */
  sheetOpen: boolean;
  /** The planner screen says so as it mounts and unmounts. */
  setSheetOpen(open: boolean): void;
  /**
   * Changes the form's stations. The answer was for the old one, so it goes, and so
   * does the slot chosen as the map's target.
   */
  editForm(update: (form: PlannerForm) => PlannerForm): void;
  /** The "Include …" switch: drops the answer, but keeps the target slot. */
  setIncludeSpecial(value: boolean): void;
  /** Searches `form`, or the current one. */
  find(form?: PlannerForm): Promise<void>;
  /**
   * A station from the map, as From, To or a via (the first empty via row, else a new
   * one), searching at once if that completes the form.
   */
  placeFromMap(station: Station, end: PlannerEnd): void;
  /** Where a station tapped on the map goes while the planner is open. */
  targetSlot: PlannerSlot;
  /** A slot tapped or typed into becomes the target; any edit to the form lets it go. */
  setActiveSlot(slot: PlannerSlot | null): void;
  /** A station tapped on the map, into the target slot — searching if that completes the form. */
  pickOnMap(station: Station): void;
  /** Puts the answer's gold line back on the map and flies to it — the screen asks on opening. */
  showOnMap(): void;
  /** An empty form and no answer: Clear, a spent plan, a region switch. */
  reset(): void;
}

const EMPTY_FORM: PlannerForm = { from: null, to: null, vias: [], includeSpecial: true };

const PlannerContext = createContext<PlannerValue | null>(null);

function fillSlot(form: PlannerForm, slot: PlannerSlot, station: Station): PlannerForm {
  if (slot === "from") return { ...form, from: station };
  if (slot === "to") return { ...form, to: station };
  return { ...form, vias: form.vias.map((s, i) => (i === slot ? station : s)) };
}

/** From a station sheet's buttons: a via goes into the first empty row, else a new one. */
function placeStation(form: PlannerForm, station: Station, end: PlannerEnd): PlannerForm {
  if (end !== "via") return fillSlot(form, end, station);
  const empty = form.vias.indexOf(null);
  return empty === -1 ? { ...form, vias: [...form.vias, station] } : fillSlot(form, empty, station);
}

/** The slot a map tap fills (see the header). An active via row since removed is ignored. */
function targetOf(form: PlannerForm, active: PlannerSlot | null): PlannerSlot {
  if (active !== null && (typeof active !== "number" || active < form.vias.length)) return active;
  if (!form.from) return "from";
  const emptyVia = form.vias.indexOf(null);
  if (emptyVia !== -1) return emptyVia;
  return "to";
}

/** Both ends and every via row filled: what `find` would refuse otherwise. */
function isComplete({ from, to, vias }: PlannerForm): boolean {
  return from !== null && to !== null && !vias.includes(null);
}

/** A station id is `string | number` off the API, and may be negative (see `API.md`). */
function stationId(station: Station): number {
  return typeof station.id === "string" ? Number.parseInt(station.id, 10) : station.id;
}

export function PlannerProvider({ children }: { children: ReactNode }): ReactNode {
  const { regionId } = useRegion();
  const { ownerKey, highlight, refit, clear: clearHighlight } = useHighlight();
  const { showClosed } = useLayerPrefs();

  const [form, setForm] = useState<PlannerForm>(EMPTY_FORM);
  const [result, setResult] = useState<PlannerResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [activeSlot, setActiveSlot] = useState<PlannerSlot | null>(null);
  // Every change is built on this, and writes it at once, so two changes before the
  // next render build on each other rather than the second undoing the first
  const formRef = useRef(form);
  formRef.current = form;
  const activeRef = useRef(activeSlot);
  activeRef.current = activeSlot;
  const targetSlot = useMemo(() => targetOf(form, activeSlot), [form, activeSlot]);
  // Only the latest search may write: anything that drops the answer also drops a
  // search still running, whose answer would be for a form that no longer exists
  const searchRef = useRef(0);

  // Read from the callbacks, so they stay stable while knowing what the map shows
  const mapShowsPlan = useRef(false);
  mapShowsPlan.current = ownerKey === PLANNER_OWNER;

  const dropResult = useCallback((): void => {
    searchRef.current++;
    setSearching(false);
    setResult(null);
    setError(null);
    if (mapShowsPlan.current) clearHighlight();
  }, [clearHighlight]);

  const editForm = useCallback<PlannerValue["editForm"]>(
    (update) => {
      const next = update(formRef.current);
      formRef.current = next;
      setForm(next);
      // A pick or a clear is done with its slot, and a via row moved or removed has
      // taken its index with it
      activeRef.current = null;
      setActiveSlot(null);
      dropResult();
    },
    [dropResult],
  );

  const setIncludeSpecial = useCallback(
    (value: boolean): void => {
      const next = { ...formRef.current, includeSpecial: value };
      formRef.current = next;
      setForm(next);
      dropResult();
    },
    [dropResult],
  );

  const reset = useCallback((): void => {
    formRef.current = EMPTY_FORM;
    setForm(EMPTY_FORM);
    activeRef.current = null;
    setActiveSlot(null);
    dropResult();
  }, [dropResult]);

  // Only a *change* of region resets, not the first render. The highlight provider
  // clears the map on the same switch.
  const mountedRegion = useRef(regionId);
  useEffect(() => {
    if (mountedRegion.current === regionId) return;
    mountedRegion.current = regionId;
    reset();
  }, [regionId, reset]);

  // Flipping "All inactive lines" drops the answer, as the form's own switch does: a
  // plan over lines just hidden must not stay one tap from the selection
  const shownClosed = useRef(showClosed);
  useEffect(() => {
    if (shownClosed.current === showClosed) return;
    shownClosed.current = showClosed;
    dropResult();
  }, [showClosed, dropResult]);

  useOnSessionEnd(reset);

  const highlightResult = useCallback(
    ({ routes, bounds }: PlannerResult): void => {
      highlight({
        trackIds: routes.map((r) => r.track_id),
        kind: "planner",
        // A terminal route joined between its endpoints is highlighted along the
        // stretch travelled only, so the gold line stops at the station.
        partials: routes.flatMap((r) => (r.partial ? [r.partial] : [])),
        ownerKey: PLANNER_OWNER,
        bounds,
      });
    },
    [highlight],
  );

  const find = useCallback(
    async (searched?: PlannerForm): Promise<void> => {
      const { from, to, vias, includeSpecial } = searched ?? form;
      if (!from || !to) {
        setError("Pick both a from and a to station.");
        return;
      }
      if (vias.some((s) => s === null)) {
        setError("Fill in every via station, or remove the empty ones.");
        return;
      }

      dropResult();
      const request = searchRef.current;
      setSearching(true);
      try {
        const answer = await api.plan({
          fromStationId: stationId(from),
          toStationId: stationId(to),
          viaStationIds: vias.flatMap((s) => (s ? [stationId(s)] : [])),
          includeSpecial: hasOrdinaryNonRegular(regionId) && includeSpecial,
          // Closed lines while the map shows them all, as on the web: how a past
          // trip over a line since closed gets planned
          includeClosed: showClosed,
        });
        if (request !== searchRef.current) return;

        // "No path found" is a 200 with an `error`, not a failure — see `API.md`
        if (answer.error) {
          setError(answer.error);
          return;
        }

        const added = answer.addedVias ?? [];
        const found = {
          routes: answer.routes,
          totalDistance: answer.totalDistance,
          bounds: answer.bounds,
          addedNotice: addedViasNotice(added),
        };
        // Not through editForm: the plan already goes by them, so it stands
        if (added.length > 0) {
          const next = {
            ...formRef.current,
            vias: withAddedVias<Station | null>(vias, added, (station) => station),
          };
          formRef.current = next;
          setForm(next);
          // A slot chosen since is an index into the rows as they were
          activeRef.current = null;
          setActiveSlot(null);
        }
        setResult(found);
        highlightResult(found);
      } catch (caught) {
        if (request !== searchRef.current) return;
        setError(caught instanceof Error ? caught.message : "Could not plan that journey.");
      } finally {
        if (request === searchRef.current) setSearching(false);
      }
    },
    [form, regionId, showClosed, dropResult, highlightResult],
  );

  const place = useCallback(
    (next: PlannerForm): void => {
      formRef.current = next;
      setForm(next);
      activeRef.current = null;
      setActiveSlot(null);
      dropResult();
      if (isComplete(next)) void find(next);
    },
    [dropResult, find],
  );

  const placeFromMap = useCallback<PlannerValue["placeFromMap"]>(
    (station, end) => place(placeStation(formRef.current, station, end)),
    [place],
  );

  const pickOnMap = useCallback<PlannerValue["pickOnMap"]>(
    (station) => {
      const form = formRef.current;
      place(fillSlot(form, targetOf(form, activeRef.current), station));
    },
    [place],
  );

  const showOnMap = useCallback((): void => {
    if (!result) return;
    if (mapShowsPlan.current) refit();
    else highlightResult(result);
  }, [result, highlightResult, refit]);

  const value = useMemo(
    () => ({
      form,
      result,
      error,
      searching,
      sheetOpen,
      setSheetOpen,
      editForm,
      setIncludeSpecial,
      find,
      placeFromMap,
      targetSlot,
      setActiveSlot,
      pickOnMap,
      showOnMap,
      reset,
    }),
    [
      form,
      result,
      error,
      searching,
      sheetOpen,
      editForm,
      setIncludeSpecial,
      find,
      placeFromMap,
      targetSlot,
      pickOnMap,
      showOnMap,
      reset,
    ],
  );

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner(): PlannerValue {
  const value = useContext(PlannerContext);
  if (!value) throw new Error("usePlanner must be used inside a PlannerProvider");
  return value;
}
