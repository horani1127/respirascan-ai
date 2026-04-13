import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";
import { buildNextEnv, loadSimplat4mNodeEnv } from "./load-node-env";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

loadSimplat4mNodeEnv({
  appDir: path.resolve(__dirname, ".."),
  appEnvFileName: "respirascan-ai.app.env",
});

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: path.resolve(__dirname),
  env: buildNextEnv([
    "NEXT_PUBLIC_APP_ID",
    "NEXT_PUBLIC_API_BASE_URL",
    "NEXT_PUBLIC_PLATFORM_API_BASE_URL",
    "PLATFORM_API_BASE_URL",
  ]),
};

export default nextConfig;
