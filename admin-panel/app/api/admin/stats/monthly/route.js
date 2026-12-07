import { proxyAdminStats } from "../../../../../lib/adminStatsProxy";

export async function GET(request) {
  return proxyAdminStats(request, "/monthly", "Failed to fetch monthly stats");
}
