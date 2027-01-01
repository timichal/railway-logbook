// node ai-routes/tools/frenchFeed.mjs <gtfs dir>
//
// SNCF's feed, once mergeFeeds.mjs has taken the trains out of it, still lists buses as trips of the
// train lines. Their stops say so: "StopPoint:OCECar TER-87212027", a train's "OCETrain TER-…", and
// never both on one trip. This gives the buses routes of their own of type 3, which `lab init` passes
// over and feedDates.mjs tells apart. Running it again changes nothing.
import fs from "node:fs";

const [dir] = process.argv.slice(2);
if (!dir) throw new Error("frenchFeed.mjs <gtfs dir>");

const read = (file) => fs.readFileSync(`${dir}/${file}`, "utf8").trim().split("\n");
const write = (file, lines) => fs.writeFileSync(`${dir}/${file}`, `${lines.join("\n")}\n`);
const column = (head, name) => head.split(",").indexOf(name);

const kinds = new Map();
const [timesHead, ...times] = read("stop_times.txt");
const tripAt = column(timesHead, "trip_id");
for (const line of times) {
  // Ids have no comma, and only values with a space are quoted
  const kind = line.match(/StopPoint:OCE(.*?)-\d+/)?.[1];
  if (!kind) continue; // Eurostar and Trenitalia
  const trip = line.split(",")[tripAt].replaceAll('"', "");
  const bus = kind.startsWith("Car ");
  if (kinds.has(trip) && kinds.get(trip) !== bus)
    throw new Error(`${trip} calls as a train and as a bus`);
  kinds.set(trip, bus);
}

const [tripsHead, ...trips] = read("trips.txt");
const [idAt, routeAt] = [column(tripsHead, "trip_id"), column(tripsHead, "route_id")];
if (routeAt !== 0) throw new Error("trips.txt no longer begins with the route");
const ofBuses = new Set();
let buses = 0;
const marked = trips.map((line) => {
  const values = line.split(",");
  if (!kinds.get(values[idAt].replaceAll('"', ""))) return line;
  buses++;
  if (values[0].endsWith("BUS")) return line;
  ofBuses.add(values[0]);
  return [`${values[0]}BUS`, ...values.slice(1)].join();
});

const [routesHead, ...routes] = read("routes.txt");
if (column(routesHead, "route_id") !== 0)
  throw new Error("routes.txt no longer begins with its id");
const added = routes
  .filter((line) => ofBuses.has(line.split(",")[0]))
  .map((line) => {
    const id = line.split(",")[0];
    const bus = line.replace(id, `${id}BUS`).replace(/,2,/, ",3,");
    if (bus === line.replace(id, `${id}BUS`)) throw new Error(`no type in ${line}`);
    return bus;
  });
write("trips.txt", [tripsHead, ...marked]);
write("routes.txt", [routesHead, ...routes, ...added]);
console.log(`${trips.length - buses} trains, ${buses} buses on ${added.length} train lines`);
