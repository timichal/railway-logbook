// node ai-routes/tools/czechFeed.mjs <out folder> <cz-czptt-gtfs.zip>
//
// The Czech trains for `lab init`, from Oběhy's GTFS of the national timetable. It cuts a train
// into trips where its line's name changes (S5 to S50 at Kladno) and where a bus takes over.
// `lab` counts trains over a stretch, so the trips of one train that follow each other by rail are
// joined again, under the first one's route. Buses, shapes and transfers are left out.
//
// `lab init` finds the track between two stations from one point at each. Where a station's lines
// aren't joined near that point, it goes the long way round (listed as "suspicious"): BRANCHES
// then gives the trains of one line a point on their own track.
import { execFileSync } from "node:child_process";
import fs from "node:fs";

// The station, a point on the branch's track, and the stops next to it that tell its trains
const BRANCHES = [
  {
    station: "Hulín",
    lon: "17.4778",
    lat: "49.3152",
    next: ["Třebětice", "Holešov", "Bystřice pod Hostýnem"],
  },
  {
    station: "Valašské Meziříčí",
    lon: "17.9611",
    lat: "49.4745",
    next: ["Branky na Moravě", "Podhradní Lhota"],
  },
  { station: "Veřovice", lon: "18.1327572", lat: "49.5372042", next: ["Ženklava"] },
  {
    station: "Suchdol nad Odrou",
    lon: "17.9387448",
    lat: "49.6426219",
    next: ["Mankovice", "Hladké Životice místní nádraží"],
  },
  {
    station: "Suchdol nad Odrou",
    lon: "17.9394953",
    lat: "49.6419249",
    next: ["Šenov u Nového Jičína"],
  },
  { station: "Studénka", lon: "18.0664891", lat: "49.7078561", next: ["Studénka město"] },
  {
    station: "Chotěbuz",
    lon: "18.5983941",
    lat: "49.7814699",
    next: ["Albrechtice u Českého Těšína"],
  },
  { station: "Český Těšín", lon: "18.6226920", lat: "49.7432765", next: ["Ropice"] },
  {
    station: "Olomouc hlavní nádraží",
    lon: "17.2784993",
    lat: "49.5928739",
    next: ["Bystrovany", "Velká Bystřice", "Hlubočky-Mariánské Údolí"],
  },
  { station: "Skalice nad Svitavou", lon: "16.6102977", lat: "49.4800351", next: ["Boskovice"] },
  {
    station: "Zaječí",
    lon: "16.7815241",
    lat: "48.8897048",
    next: ["Velké Pavlovice", "Kobylí na Moravě"],
  },
  {
    station: "Světlá nad Sázavou",
    lon: "15.4171904",
    lat: "49.6703720",
    next: ["Světlá nad Sázavou město"],
  },
  {
    station: "Havlíčkův Brod",
    lon: "15.5876825",
    lat: "49.5991164",
    next: ["Mírovka", "Šlapanov", "Jihlava"],
  },
  {
    station: "Ústí nad Orlicí",
    lon: "16.3780069",
    lat: "49.9715380",
    next: ["Dolní Libchavy", "Letohrad"],
  },
  { station: "Moravany", lon: "15.9463653", lat: "50.0024938", next: ["Platěnice"] },
  {
    station: "Pardubice centrum",
    lon: "15.7726306",
    lat: "50.0314511",
    next: ["Pardubice hlavní nádraží"],
  },
  {
    station: "Choceň",
    lon: "16.2230514",
    lat: "49.9938520",
    next: ["Újezd u Chocně", "Čermná nad Orlicí", "Borohrádek"],
  },
  {
    station: "Rudoltice v Čechách",
    lon: "16.5721281",
    lat: "49.8927343",
    next: ["Luková u Rudoltic v Čechách", "Lanškroun"],
  },
  {
    station: "Stará Paka",
    lon: "15.4866915",
    lat: "50.5163423",
    next: ["Levínská Olešnice", "Mostek", "Dvůr Králové nad Labem"],
  },
  { station: "Libuň", lon: "15.3035348", lat: "50.4898356", next: ["Kněžnice"] },
  { station: "Turnov", lon: "15.1385285", lat: "50.5866899", next: ["Turnov město"] },
  {
    station: "Česká Lípa hlavní nádraží",
    lon: "14.5327552",
    lat: "50.6769247",
    next: ["Zahrádky u České Lípy"],
  },
  {
    station: "Ústí nad Labem hlavní nádraží",
    lon: "14.0443864",
    lat: "50.6595237",
    next: ["Ústí nad Labem západ", "Ústí nad Labem-Střekov", "Teplice v Čechách"],
  },
  {
    station: "Ústí nad Labem západ",
    lon: "14.0298082",
    lat: "50.6580429",
    next: ["Ústí nad Labem-Střekov"],
  },
  { station: "Děčín hlavní nádraží", lon: "14.2016440", lat: "50.7734190", next: ["Děčín východ"] },
  {
    station: "Mariánské Lázně",
    lon: "12.6945540",
    lat: "49.9569867",
    next: ["Mariánské Lázně město"],
  },
  { station: "Bečov nad Teplou", lon: "12.8310384", lat: "50.0829525", next: ["Otročín"] },
  { station: "Aš", lon: "12.2000152", lat: "50.2094092", next: ["Aš město"] },
  {
    station: "Lužná u Rakovníka",
    lon: "13.7703051",
    lat: "50.1448367",
    next: ["Rakovník zastávka", "Rakovník"],
  },
  {
    station: "Čerčany",
    lon: "14.7017725",
    lat: "49.8503774",
    next: ["Lštění"],
  },
  {
    station: "Čerčany",
    lon: "14.7014458",
    lat: "49.8504221",
    next: ["Poříčí nad Sázavou", "Týnec nad Sázavou"],
  },
  { station: "Praha-Bubny", lon: "14.4400314", lat: "50.1002697", next: ["Praha-Podbaba"] },
  {
    station: "Praha-Bubny",
    lon: "14.4398301",
    lat: "50.1002488",
    next: ["Praha-Výstaviště", "Praha-Dejvice", "Praha Masarykovo nádraží", "Praha hlavní nádraží"],
  },
  {
    station: "Kralupy nad Vltavou",
    lon: "14.3133144",
    lat: "50.2383696",
    next: ["Kralupy nad Vltavou-Minice", "Kralupy nad Vltavou předměstí"],
  },
  {
    station: "Kolín",
    lon: "15.2145327",
    lat: "50.0254498",
    next: [
      "Kolín-Zálabí",
      "Velký Osek",
      "Poděbrady",
      "Hlízov",
      "Kutná Hora hlavní nádraží",
      "Havlíčkův Brod",
    ],
  },
  {
    station: "Kamenný Přívoz",
    lon: "14.5169582",
    lat: "49.8668645",
    next: ["Krhanice", "Prosečnice"],
  },
  {
    station: "Benešov u Prahy",
    lon: "14.6827825",
    lat: "49.7798030",
    next: ["Myslíč"],
  },
  {
    station: "Beroun",
    lon: "14.0766632",
    lat: "49.9573815",
    next: ["Beroun-Závodí", "Nižbor"],
  },
  {
    station: "Beroun-Závodí",
    lon: "14.0837043",
    lat: "49.9670567",
    next: ["Beroun", "Vráž u Berouna"],
  },
  {
    station: "Praha Masarykovo nádraží",
    lon: "14.4342012",
    lat: "50.0881961",
    next: ["Praha-Bubny"],
  },
  {
    station: "Nezvěstice",
    lon: "13.5168176",
    lat: "49.6424783",
    next: ["Šťáhlavice"],
  },
  {
    station: "Nepomuk",
    lon: "13.6089796",
    lat: "49.4974665",
    next: ["Třebčice"],
  },
  {
    station: "Pňovany",
    lon: "13.0902001",
    lat: "49.7886843",
    next: ["Blahousty"],
  },
  {
    station: "Nýřany",
    lon: "13.2093579",
    lat: "49.7151303",
    next: ["Kamenný Újezd u Nýřan"],
  },
  {
    station: "Plzeň hlavní nádraží",
    lon: "13.3879489",
    lat: "49.7437725",
    next: ["Plzeň zastávka", "Plzeň-Doudlevce"],
  },
  {
    station: "Tábor",
    lon: "14.6767034",
    lat: "49.4134973",
    next: ["Horky u Tábora", "Slapy"],
  },
  {
    station: "Strakonice",
    lon: "13.9166632",
    lat: "49.2553412",
    next: ["Řepice"],
  },
  {
    station: "Rybník",
    lon: "14.4315823",
    lat: "48.6495515",
    next: ["Rožmberk nad Vltavou"],
  },
];

const [out, zip] = process.argv.slice(2);
if (!zip) throw new Error("czechFeed.mjs <out folder> <cz-czptt-gtfs.zip>");
fs.mkdirSync(out, { recursive: true });

const fields = (line) =>
  [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)]
    .slice(0, line.endsWith(",") ? undefined : -1)
    .map((m) => (m[1].startsWith('"') ? m[1].slice(1, -1).replaceAll('""', '"') : m[1]));

function read(file) {
  const text = execFileSync("unzip", ["-p", zip, file], { maxBuffer: 2 ** 30 }).toString("utf8");
  const [head, ...lines] = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  const names = fields(head);
  return lines.filter(Boolean).map((line) => {
    const values = fields(line);
    if (values.length !== names.length) throw new Error(`${file}: ${line}`);
    return Object.fromEntries(names.map((name, i) => [name, values[i]]));
  });
}

function write(file, rows) {
  const head = Object.keys(rows[0]);
  const line = (r) => head.map((k) => `"${r[k].replaceAll('"', '""')}"`).join();
  fs.writeFileSync(`${out}/${file}`, `${[head.join(), ...rows.map(line)].join("\n")}\n`);
  console.log(`${file}: ${rows.length}`);
}

const routes = new Map(read("routes.txt").map((r) => [r.route_id, r]));
const isRail = (trip) => /^(2|1\d\d)$/.test(routes.get(trip.route_id).route_type);
const times = Map.groupBy(read("stop_times.txt"), (s) => s.trip_id);
for (const list of times.values()) list.sort((a, b) => a.stop_sequence - b.stop_sequence);
const stops = new Map(read("stops.txt").map((s) => [s.stop_id, s]));
const stationOf = (time) => stops.get(time.stop_id).parent_station || time.stop_id;

const trips = [];
const stopTimes = [];
let joined = 0;
let buses = 0;
// The parts of a train have its id with :1, :2 … after it
const trains = Map.groupBy(read("trips.txt"), (t) => t.trip_id.replace(/:\d+$/, ""));
for (const parts of trains.values()) {
  parts.sort((a, b) => a.trip_id.split(":").at(-1) - b.trip_id.split(":").at(-1));
  let last = null;
  for (const part of parts) {
    if (!isRail(part)) {
      buses++;
      last = null;
      continue;
    }
    const own = times.get(part.trip_id);
    if (last && last.service === part.service_id && last.station === stationOf(own[0])) {
      // The stop where the parts meet is in both
      for (const s of own.slice(1))
        stopTimes.push({ ...s, trip_id: last.id, stop_sequence: String(++last.n) });
      last.station = stationOf(own.at(-1));
      joined++;
      continue;
    }
    trips.push({ ...part, shape_id: "" });
    last = { id: part.trip_id, service: part.service_id, station: stationOf(own.at(-1)), n: 0 };
    for (const s of own) stopTimes.push({ ...s, stop_sequence: String(++last.n) });
  }
}
console.log(`${trips.length} trains, ${joined} parts joined, ${buses} bus parts left out`);

let moved = 0;
const nameOf = (time) => time && stops.get(stationOf(time)).stop_name;
for (const list of Map.groupBy(stopTimes, (s) => s.trip_id).values())
  for (const [i, time] of list.entries()) {
    const beside = [nameOf(list[i - 1]), nameOf(list[i + 1])];
    const branch = BRANCHES.find(
      (b) => b.station === nameOf(time) && b.next.some((n) => beside.includes(n)),
    );
    if (!branch) continue;
    const station = stops.get(stationOf(time));
    const id = `${station.stop_id}:branch${BRANCHES.indexOf(branch)}`;
    stops.set(id, { ...station, stop_id: id, stop_lon: branch.lon, stop_lat: branch.lat });
    time.stop_id = id;
    moved++;
  }
console.log(`${moved} calls moved to a branch's own track`);

const services = new Set(trips.map((t) => t.service_id));
const usedRoutes = new Set(trips.map((t) => t.route_id));
const usedStops = new Set(stopTimes.flatMap((s) => [s.stop_id, stationOf(s)]));
write("trips.txt", trips);
write("stop_times.txt", stopTimes);
write(
  "routes.txt",
  [...routes.values()].filter((r) => usedRoutes.has(r.route_id)),
);
write(
  "stops.txt",
  [...stops.values()].filter((s) => usedStops.has(s.stop_id)),
);
for (const file of ["calendar.txt", "calendar_dates.txt"])
  write(
    file,
    read(file).filter((r) => services.has(r.service_id)),
  );
for (const file of ["agency.txt", "feed_info.txt", "attributions.txt"]) write(file, read(file));
