import { Server } from "socket.io";
import { socketAuthMiddleware } from "./socket-auth-middleware.js";
import { registerChatSocketHandlers } from "./chat-socket-handler.js";

let io = null;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || "*",
      methods: ["GET", "POST", "DELETE", "PUT", "PATCH"],
      allowedHeaders: ["Content-Type", "Authorization"],
      credentials: true,
    },
  });

  // Every connection must present a valid JWT before it's allowed to join
  // rooms or emit anything — replaces the old "trust whatever the client sends" setup.
  io.use(socketAuthMiddleware);

  io.on("connection", (socket) => {
    registerChatSocketHandlers(io, socket);
  });

  return io;
};

// Lets REST controllers (e.g. chat-controller) push realtime updates for
// actions that came in over plain HTTP instead of a socket event.
export const getIO = () => io;
