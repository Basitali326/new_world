// Cross-platform build (Windows, macOS, Linux, Hostinger).
// Loads .env if present, sets the build defaults, then builds the website and the API.
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

if (existsSync(".env")) process.loadEnvFile(".env");

const env = {
  ...process.env,
  PORT: process.env.PORT || "20775",
  BASE_PATH: process.env.BASE_PATH || "/",
  NODE_ENV: "production",
  // The browser bundle needs the publishable key; fall back to the server copy.
  VITE_CLERK_PUBLISHABLE_KEY:
    process.env.VITE_CLERK_PUBLISHABLE_KEY || process.env.CLERK_PUBLISHABLE_KEY || "",
};

for (const pkg of ["@workspace/2worlds-dispatch", "@workspace/api-server"]) {
  const result = spawnSync(`pnpm --filter ${pkg} run build`, {
    stdio: "inherit",
    env,
    shell: true,
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
