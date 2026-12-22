import { requireRegion } from "@/lib/api/params";
import { adminRead } from "@/lib/api/webSession";
import { nonPublicRouteDetails } from "@/lib/routeQueries";

/**
 * GET /api/admin/routes/hidden-details?region= — the `RouteDetails` of the routes
 * the public `/api/route-details` leaves out (hidden, or an AI entry waiting for
 * approval), for the admin map's popups. A route handler for the reason
 * `api/admin/routes` gives.
 */
export function GET(request: Request): Promise<Response> {
  return adminRead(() => nonPublicRouteDetails(requireRegion(new URL(request.url))));
}
