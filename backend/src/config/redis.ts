import { createClient, RedisClientType } from "redis";

export const redisClient: RedisClientType = createClient({
  url: process.env.REDIS_URL!,
  socket: {
    // TCP Keepalive to prevent connection drops on Render
    keepAlive: true,
    // Connection timeout: 5 seconds
    connectTimeout: 5000,
    // Command timeout: 3 seconds
    timeout: 3000,
    reconnectStrategy: (retries: number) => {
      if (retries > 10) {
        console.log("Max retries exceeded");
        return false;
      }
      const jitter = Math.floor(Math.random() * 100);
      const delay = Math.min(100 * retries, 3000);
      console.log(`Retrying in ${delay + jitter}ms... (attempt ${retries})`);
      return delay + jitter;
    },
  },
  // Pool settings for Render
  disableOfflineQueue: true,
});

redisClient.on("ready", () => console.log("✅ Connected to Redis"));
redisClient.on("error", (err) => console.error("❌ Redis error:", err));
redisClient.on("reconnecting", () => console.error("🔄 Reconnecting..."));
