export default function socketHandler(io) {
  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    // join match room
    socket.on("join-match", (matchId) => {
      const roomName = `match_${matchId}`;
      socket.join(roomName);
      console.log(`Socket ${socket.id} joined room: ${roomName}`);
    });
    // leave match room
    socket.on("leave-match", (matchId) => {
      const roomName = `match_${matchId}`;
      socket.leave(roomName);
      console.log(`Socket ${socket.id} left room: ${roomName}`);
    });
    socket.on("disconnect", () => {
      console.log("Client disconnected");
    });
  });
}
