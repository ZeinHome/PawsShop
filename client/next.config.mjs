import { createRequire } from "node:module";
import path from "path";
import { apiConfig } from "../next-api.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  sassOptions: {
    implementation: createRequire(import.meta.url).resolve("sass"),
    includePaths: [
      path.join(process.cwd(), "src"),
    ],
    additionalData: `
      @use "shared/styles/variables.scss" as *;
    `,
    quietDeps: true,
    silenceDeprecations: [
      "legacy-js-api",
      "import",
    ],
  },
  ...apiConfig,
};

export default nextConfig;
