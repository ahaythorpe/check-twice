import type { NextConfig } from "next";

const OCR_FILES = ["tesseract.js", "tesseract.js-core", "wasm-feature-detect", "bmp-js", "zlibjs", "node-fetch", "is-url", "regenerator-runtime", "idb-keyval", "whatwg-url", "tr46", "webidl-conversions"].map((name) => `./node_modules/${name}/**/*`);

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The picture reader (Tesseract) runs in a worker thread and loads its own
  // wasm files. Keep it out of the bundle and ship its files with the two
  // routes that read pictures.
  serverExternalPackages: ["tesseract.js"],
  // The worker is started from a file path, so the build cannot see what it
  // needs. Without these the reader works on a laptop and hangs on Vercel.
  outputFileTracingIncludes: {
    "/api/linq/webhook": OCR_FILES,
    "/api/brain": OCR_FILES,
  },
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
