import express from "express";
import path from "path";
import fs from "fs";
import { redisClient } from "../config/redis";

// load lua scripts
const luaScript = fs.readFileSync(
  path.join(__dirname, "../lua/ratelimit.lua"),
  "utf-8",
);

// Rate limiter configuration
const WINDOW_SECONDS = 900;
const MAX_REQUEST = 100;

const ratelimiterMiddleware = async (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
): Promise<void> => {
  try {
    // Get client IP (handle proxies)

    const clientIp =
      (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
      req.socket.remoteAddress ||
      "unknown";

    const key = `rate-limiter:${clientIp}`;
    const now = new Date();

    // Executing lua script using eval
    const result = await redisClient.eval(luaScript, {
      keys: [key],
      arguments: [
        WINDOW_SECONDS.toString(),
        MAX_REQUEST.toString(),
        now.toString(),
      ],
    });

    if (result === 1) {
      // request allowed
      next();
    } else {
      redisClient.PUBLISH(
        "block-events",
        JSON.stringify({
          clientIp: clientIp,
          type: "blocked",
        }),
      );
      res.status(429).json({
        error: "Too many request",
        message: `Rate limit exceed, Try again in ${WINDOW_SECONDS} seconds`,
        retryAfter: WINDOW_SECONDS,
      });
    }
  } catch (error) {
    console.error("Rate limiter error", error);
    // allow request if redis fail.
    next();
  }
};
