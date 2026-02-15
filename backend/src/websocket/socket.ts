import { WebSocket, WebSocketServer } from "ws";
import { redisClient } from "../config/redis";

const WebSocketPort = 8080;

export const socket = new WebSocketServer({ port: WebSocketPort });

socket.on("connection", async (ws) => {
  console.log("Connected to websocket...");
  await redisClient.SUBSCRIBE("block-events", (data) => {
    const parsedData = JSON.parse(data);
    socket.clients.forEach((client) => {
      if (client.readyState === ws.OPEN) {
        client.send(
          JSON.stringify({ type: parsedData.type, ip: parsedData.clientIp }),
        );
      }
    });
  });

  //   ws.on("message", (event) => console.log(""));
});
