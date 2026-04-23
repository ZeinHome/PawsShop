import {
  Sofia_Sans,
  Poppins,
} from "next/font/google";

export const sofia = Sofia_Sans({
  subsets: ["latin", "cyrillic"],
  variable: "--font-primary",
  display: "swap",
});
export const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-secondary",
  display: "swap",
});
