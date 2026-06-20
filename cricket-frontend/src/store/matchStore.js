import { create } from "zustand";
import { socket } from "../services/socket";

export const useMatchStore = create((set) => ({
  liveMatch: null,
  overlayEvent: null,

  joinMatch: (matchId) => {
    socket.emit("joinMatch", matchId);

    socket.on("match:update", (data) => {
      set({
        liveMatch: data,
      });
    });
    socket.on("overlay:event", (event) => {
      set({
        overlayEvent: event,
      });
    });
  },
}));
