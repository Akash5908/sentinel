import { redisClient } from "./config/redis";

const startServer = async () => {
  try {
    await redisClient.connect();
  } catch (error) {}
};

startServer();
