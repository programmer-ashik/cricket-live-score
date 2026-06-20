import http from "http";
import app from "./app.js";
import { Server } from "socket.io";
import socketHandler from "./sockets/index.js";
import connectDB from "./config/db.js";

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true,
  },
});

// attach io to app
app.set("io", io);

// socket system
socketHandler(io);

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  console.log("Connected to MongoDB");
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.log(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});
