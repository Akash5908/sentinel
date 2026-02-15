import { redisClient } from "./config/redis";
import { socket } from "./websocket/socket";

const startServer = async () => {
  try {
    await redisClient.connect();
    socket.on("connection", () => {
      console.log("✅ Conneced to websocket");
    });
  } catch (error) {
    console.error("❌ Failed to start server.");
  }
};

startServer();
