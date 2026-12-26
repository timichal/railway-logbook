import { readJsonBody, trackIdList } from "@/lib/api/params";
import { apiHandler, jsonResponse } from "@/lib/api/response";
import { MAX_ROUTE_STOPS_ROUTES, routeStopsByIds } from "@/lib/routeQueries";

/**
 * POST /api/public/route-stops — { trackIds } → each route's stations and two ends,
 * with where they sit along it (`routeStopsByIds`): what a click on part of a line
 * snaps to in the Route Logger. The map asks about the routes under one point, so
 * the first few ids are all it answers. A POST and public, for the reasons
 * `api/public/routes` gives.
 */
export async function POST(request: Request): Promise<Response> {
  return apiHandler(async () => {
    const trackIds = trackIdList(await readJsonBody(request), "trackIds");

    return jsonResponse(await routeStopsByIds(trackIds.slice(0, MAX_ROUTE_STOPS_ROUTES)));
  });
}
