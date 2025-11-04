// next.config.js
import type { NextConfig } from "next";

const nextConfig = {
  basePath: "/translate",
  trailingSlash: true, // Optional: makes /translate/ instead of /translate
  assetPrefix: "/translate/", // Critical for images, JS, CSS
  output: "standalone", // Recommended for subpath deploys
};

export default nextConfig;
