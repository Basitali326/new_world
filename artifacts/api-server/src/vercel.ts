// Vercel serverless entry: the same Express app, without app.listen().
import type { IncomingMessage, ServerResponse } from "node:http";
import { databasePath, isRemoteDatabase, prepareDatabase } from "@workspace/db";
import app from "./app";
import { logger } from "./lib/logger";

let ready: Promise<void> | undefined;

function prepareOnce(): Promise<void> {
  ready ??= prepareDatabase()
    .then(() => {
      logger.info(
        { databasePath: isRemoteDatabase ? "remote" : databasePath },
        "SQLite database ready",
      );
    })
    .catch((err) => {
      ready = undefined;
      throw err;
    });
  return ready;
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  try {
    await prepareOnce();
  } catch (err) {
    logger.error({ err }, "Could not prepare the SQLite database");
    res.statusCode = 500;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ error: "Database unavailable" }));
    return;
  }
  app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
