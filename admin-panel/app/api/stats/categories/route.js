export async function GET() {
  try {
    const API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
    const response = await fetch(`${API_URL}/admin/stats/categories`);
    const data = await response.json();
    return Response.json(data);
  } catch (error) {
    console.error("Error fetching category stats:", error);
    return Response.json({ error: "Failed to fetch category stats" }, { status: 500 });
  }
}
