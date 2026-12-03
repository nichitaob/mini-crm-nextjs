import type { NextConfig } from "next";

const config: NextConfig = {
  // pdfkit reads its font metrics from disk at runtime, so it must not be bundled
  serverExternalPackages: ["pdfkit"],
};

export default config;
