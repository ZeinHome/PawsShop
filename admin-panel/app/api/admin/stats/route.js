import { proxyAdminStats } from "../../../../lib/adminStatsProxy";

export async function GET(request) {
  return proxyAdminStats(request, "", "Failed to fetch stats");
}
