import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The picture reader (Tesseract) runs in a worker thread and loads its own
  // wasm files. Keep it out of the bundle and ship its files with the two
  // routes that read pictures.
  serverExternalPackages: ["tesseract.js"],
  outputFileTracingIncludes: {
    "/api/linq/webhook": ["./node_modules/tesseract.js/**/*", "./node_modules/tesseract.js-core/**/*"],
    "/api/brain": ["./node_modules/tesseract.js/**/*", "./node_modules/tesseract.js-core/**/*"],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
