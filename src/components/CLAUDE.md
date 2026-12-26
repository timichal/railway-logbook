# Components and UI

One directory per part of the app. Always import a component by its full path (`@/components/<dir>/<Name>`), from a sibling too. **Every icon goes through `ui/Icon`** by name: add a new glyph there, never an inline `<svg>`. `IconButton` is a label-less `iconBtn` around one.

## Styling

- **The palette is the token layer.** `html.dark` in `globals.css` re-points Tailwind's neutral ramp, so an ordinary `bg-gray-50` / `text-gray-700` / `border-gray-200` is dark-correct for free. Use `bg-surface` / `text-fg` rather than `bg-white` / `text-black`: literal `white` and `black` mean the literal colour (text on a solid button, scrims). Accent ramps flip only at their ends (50–300 and 700–950), so a `hover:` meaning "a step deeper" needs a literal-hex `dark:` override (mostly in `buttonStyles.ts`).
- The scheme is a **setting** (`src/lib/theme`) kept in **localStorage**, not `user_preferences`, so the shared map follows the visitor. A scheme change rebuilds the map.
- **Interactive states** are never written by hand at a call site: hover, active and disabled come from `src/lib/ui/buttonStyles.ts` (a named class per button role), the cursor and `:focus-visible` from `globals.css`. Inside `overflow-hidden`, inset the outline (`focus-visible:-outline-offset-2`).
- **A call site adds layout only** (`w-full`, `flex-1`, margins). An appended appearance utility wins or loses by CSS source order. A new size goes in the table's `SIZES`.
- Mobile touch targets have a 44pt floor (`min-h-11`, `md:`-reset). **The navbar picks its layout with `md:` classes, not `useIsMobile`**, because it paints before the JS loads.

## Building blocks

- **Modals** are native `<dialog>`s opened through `useModalDialog`. Mount the component only while open. A centred dialog needs `m-auto`. The top layer covers the toasts too.
- **Safe areas**: the `safe-area` utility is on the three `h-dvh` page roots. `absolute` map furniture needs nothing. Anything **`fixed`** must add its own inset.
- **Suggestion dropdowns** use `useSearchCombobox`. The list `preventDefault`s on **pointerdown** so focus never leaves the input, which is why **selecting a result blurs the input explicitly** (or the on-screen keyboard stays up).
- **Scrolling to something in the main map's sidebar** goes through `scrollInContainer`, never `scrollIntoView`, which would drag the mobile bottom sheet's overflow-hidden ancestors along. The admin page has no sheet, and `AdminList` uses `scrollIntoView`.
- Admin saves go through `useSingleFlight`. Admin lists sort in the browser with a fixed `en` collation (`adminListSort.ts`).
- **No React Compiler**: tried 2026-11-14, it skips the hot path here (`try/finally`, refs written during render), and the re-renders it could save measured 1–11ms. Re-measure before reconsidering.

## Main map layout

- **Mobile `MobileBottomSheet`**: **it moves by `transform`, never by layout, and a drag renders nothing**. What it covers reaches the map as `--sheet-visible` and camera padding. Content can move it with `useBottomSheet()?.snapTo(...)` (null on desktop).
- **The Route Logger tab is hidden, not unmounted**, so the planner and a half-filled form survive.
- **Menu** (`MenuSheet`, every width): its shape is chosen in CSS on `.menu-sheet`, not by React. The layer switches are not in the menu but in Map & Stats, because they are used while looking at the map.
- Vias in the planner are reordered with ▲▼, not HTML5 drag-and-drop, which iOS never fires.

## My Trips / My Journeys

- An open journey card shows the **lines of stations it rode** (`shared/journeyChains.ts`), built from geometry, since a journey stores no order. Riding order comes from `user_logged_parts.id`, not `created_at`, which is one value for a whole journey.
- **A saved journey is edited in the Route Logger** (`journeyEdit.ts`): the selection handlers, map clicks and highlight then work on the draft's routes, and `selectedRoutes` (the new journey's) waits untouched. Save sends only what changed, so a rename made elsewhere meanwhile survives. A card's routes are read-only.
- **No partial checkbox.** A partial ride always comes with its stretch: measured by the Journey Planner, or picked on the map with two Shift+clicks, or by touch from the route's sheet (`useStretchPick`). A plain click takes the route whole.
- **Only the edit form reads the whole journey draft.** `RailwayMap` and `RouteLogger` take its routes and name through `useJourneyEditRoutes`, so typing doesn't re-render the map.
- **An edit is a draft, not component state** (`useDraft`, `lib/ui/editGuard.tsx`), so nothing that closes or unmounts a card or the Route Logger loses it. **Don't add asking to any of those, and keep new form state in the draft.** Only what loses the page or the account asks (`confirmDiscard`: signing out, Sign in / Register, the Admin link). The exception is Sign in from the **Signed out** dialog: signing back in is how the drafts get saved.
- Trip stats (`tripStatsSql`): journey and route stats are aggregated in **separate subqueries** (a direct join fans out). Distance is **what was travelled**, by the same rule as the Route Logger's `loggedLengthKm`.

## Map & Stats

**Show on map** first: switches for lines drawn but never counted (`LayerToggles`), "All inactive lines" and the scenic highlight. Then, where `hasStatsView`, the counted rows: an unticked entry is hidden on the map _and_ left out of the numbers. In Europe those are countries, persisted in `user_preferences` (the admin map ignores them); where `hasOrdinaryNonRegular` (Japan) they are usage types, whose checkboxes are the layer switches.

## Admin

- A New tab, a pick on the map and the list switch all drop the selection. A geometry re-pick moves to the matching New tab.
- **Scenic mode** (`scenicMode` in `AdminPageClient`): the admin map hides the routes so clicks reach the parts under them.
- Admin notes are coloured by type. The AI's (`UsageAI`) have no form, only a popup to read (`AiTrackNotePopup`), and a layer switch of their own.
