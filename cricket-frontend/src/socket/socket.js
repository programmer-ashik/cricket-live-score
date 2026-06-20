import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

let socket = null;
let connectionAttempts = 0;
const MAX_ATTEMPTS = 3;

export const initSocket = () => {
  if (!socket) {
    console.log("Initializing socket connection to:", SOCKET_URL);

    try {
      socket = io(SOCKET_URL, {
        transports: ["websocket", "polling"],
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        timeout: 20000,
      });

      socket.on("connect", () => {
        console.log("✅ Socket connected successfully:", socket.id);
        connectionAttempts = 0;
      });

      socket.on("disconnect", (reason) => {
        console.log("❌ Socket disconnected:", reason);
      });

      socket.on("connect_error", (error) => {
        console.error("Socket connection error:", error.message);
        connectionAttempts++;

        if (connectionAttempts >= MAX_ATTEMPTS) {
          console.warn(
            "Max connection attempts reached. Socket may be unavailable.",
          );
        }
      });

      socket.on("reconnect", (attemptNumber) => {
        console.log("Socket reconnected after", attemptNumber, "attempts");
      });
    } catch (error) {
      console.error("Failed to initialize socket:", error);
      socket = null;
    }
  }

  return socket;
};

export const getSocket = () => {
  if (!socket) {
    return initSocket();
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log("Socket disconnected manually");
  }
};
