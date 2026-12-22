import { routeAiNotes } from "@/lib/adminRouteQueries";
import { requireRegion } from "@/lib/api/params";
import { adminRead } from "@/lib/api/webSession";

/**
 * GET /api/admin/routes/ai-notes?region= — the AI notes on the region's routes,
 * without their sources, for the admin map's popups. Apart from the public
 * `/api/route-details`, which must never carry them. A route handler for the
 * reason `api/admin/routes` gives.
 */
export function GET(request: Request): Promise<Response> {
  return adminRead(() => routeAiNotes(requireRegion(new URL(request.url))));
}
