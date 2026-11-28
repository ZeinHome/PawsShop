// const nextConfig = {
//   images: {
//     domains: [
//       "i.postimg.cc",
//       "localhost:8080",
//       "192.168.1.126",
//       "sales-box-photos.s3-eu-central-1.amazonaws.com",
//       "yourcdn.com",
//       "cdn.site",
//       "d3og57k1dk4307.cloudfront.net",
//       "localhost",
//     ],
//   },
// };

// module.exports = nextConfig;

import path from "path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  sassOptions: {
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
  // Пустой turbopack config для совместимости с Next.js 16
  turbopack: {},
};

export default nextConfig;
