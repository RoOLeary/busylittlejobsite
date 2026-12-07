import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
loadEnvConfig(root);

const nextConfig: NextConfig = {
  outputFileTracingRoot: root,
  transpilePackages: [
    "@bljobsite/core",
    "@bljobsite/db",
    "@bljobsite/ats-greenhouse",
  ],
};

export default nextConfig;