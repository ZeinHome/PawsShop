import { fileURLToPath } from "node:url";

// Both Next apps proxy browser API requests on their own origin.
const production = process.env.NODE_ENV === "production";
const api = (process.env.API_URL || (production ? "" : "http://localhost:5000/api")).replace(/\/+$/, "");
if (production && !/^https:\/\/[a-z0-9.-]+(:\d+)?\/api$/i.test(api)) {
  throw new Error("Set API_URL to the HTTPS backend URL ending in /api before building Next.js");
}

export const apiConfig = {
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  async rewrites() {
    return [{ source: "/api/:path*", destination: api + "/:path*" }];
  },
};
