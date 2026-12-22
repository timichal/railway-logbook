// Direct trains and buses on given days, from Trenitalia's public search (lefrecce.it):
//   NODE_USE_ENV_PROXY=1 node ai-routes/tools/searchItaly.mjs "Caltagirone" "Catania Centrale" 2027-01-13 2027-02-10
// Undocumented, so it may change. One request at a time with a pause; for checking single lines, never for bulk.
// If it starts refusing, stop and check by hand in a browser.
const API = "https://www.lefrecce.it/Channels.Website.BFF.WEB/website",
  [from, to, ...dates] = process.argv.slice(2);
if (!dates.length || dates.length > 8) throw new Error("Give two stations and 1 to 8 dates");
const wait = () => new Promise((r) => setTimeout(r, 3000));
async function get(url, init = {}) {
  const r = await fetch(url, {
    ...init,
    headers: { "User-Agent": "route-research", "Content-Type": "application/json" },
    signal: AbortSignal.timeout(40000),
  });
  if (!r.ok) throw new Error(`${r.status} from the search`);
  return r.json();
}
const station = async (n) => {
  const l = await get(`${API}/locations/search?limit=5&name=${encodeURIComponent(n)}`);
  const s = l.find((x) => x.name.toLowerCase() === n.toLowerCase()) ?? l[0];
  if (!s) throw new Error(`No station ${n}`);
  return s;
};
const a = await station(from);
await wait();
const b = await station(to);
console.log(`${a.name} > ${b.name}, direct only`);
for (const d of dates) {
  const seen = new Map();
  let full = false;
  for (let offset = 0; offset < 50; offset += 10) {
    await wait();
    const j = await get(`${API}/ticket/solutions`, {
      method: "POST",
      body: JSON.stringify({
        departureLocationId: a.id,
        arrivalLocationId: b.id,
        departureTime: `${d}T00:00:00.000+01:00`,
        adults: 1,
        children: 0,
        criteria: {
          frecceOnly: false,
          regionalOnly: false,
          intercityOnly: false,
          tourismOnly: false,
          noChanges: true,
          order: "DEPARTURE_DATE",
          offset,
          limit: 10,
        },
        advancedSearchRequest: { bestFare: false, bikeFilter: false },
      }),
    });
    const l = (j.solutions ?? []).map((x) => x.solution ?? x),
      day = l.filter((x) => x.departureTime?.startsWith(d));
    for (const x of day)
      seen.set(
        x.departureTime + x.trains?.[0]?.name,
        `${x.departureTime.slice(11, 16)} ${(x.trains ?? []).map((t) => `${t.trainCategory} ${t.name}`).join("+")}`,
      );
    if (l.length < 10 || day.length < l.length) {
      full = true;
      break;
    }
  }
  const v = [...seen.values()];
  console.log(d, `${v.length} direct${full ? "" : " or more"}:`, v.join(" | ") || "nothing");
}
