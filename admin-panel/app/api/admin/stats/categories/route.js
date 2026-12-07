import { proxyAdminStats } from "../../../../../lib/adminStatsProxy";

export async function GET(request) {
  return proxyAdminStats(request, "/categories", "Failed to fetch category stats");
}
