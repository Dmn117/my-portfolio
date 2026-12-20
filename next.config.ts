import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // GLB files are not content-hashed: cache for a day, then revalidate
        // in the background so updated models still arrive.
        source: "/models/:file*.glb",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
};

export default nextConfig;
