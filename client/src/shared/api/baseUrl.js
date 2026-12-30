// Server components need an absolute URL. Browser requests keep cookies on the site.
export const API_URL = process.env.NODE_ENV === "production"
  ? (typeof window === "undefined" ? process.env.API_URL?.replace(/\/+$/, "") : "/api")
  : process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
