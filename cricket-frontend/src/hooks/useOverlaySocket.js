import { useEffect } from "react";
import { socket } from "../services/socket";

export default function useOverlaySocket(setState) {

  useEffect(() => {

    socket.on("match:update", (data) => {
      setState(data);
    });

    socket.on("overlay:event", (event) => {
      setState((prev) => ({
        ...prev,
        overlayEvent: event,
      }));
    });

    socket.on("overlay:four", () => {
      setState((prev) => ({
        ...prev,
        animation: "FOUR",
      }));
    });

    socket.on("overlay:six", () => {
      setState((prev) => ({
        ...prev,
        animation: "SIX",
      }));
    });

    socket.on("overlay:wicket", () => {
      setState((prev) => ({
        ...prev,
        animation: "WICKET",
      }));
    });

  }, []);
}