import { defineConfig } from "drizzle-kit";
import path from "path";

// Same location the server uses: DATABASE_PATH relative to the project root.
const databasePath = path.resolve(
  __dirname,
  "../..",
  process.env.DATABASE_PATH || "data/dispatch.db",
);

export default defineConfig({
  schema: path.join(__dirname, "./src/schema/index.ts"),
  out: path.join(__dirname, "./migrations"),
  dialect: "turso",
  dbCredentials: {
    url: `file:${databasePath}`,
  },
});
