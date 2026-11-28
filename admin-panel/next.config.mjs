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

  // Возвращаем turbopack внутрь experimental, как было при успешном запуске
  experimental: {
    turbopack: {
      root: path.resolve(
        "C:/Users/ZeinHome/Desktop/PawsShoop/admin-panel",
      ),
    },
  },

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination:
          "http://localhost:5000/api/:path*",
      },
    ];
  },
};

export default nextConfig;
