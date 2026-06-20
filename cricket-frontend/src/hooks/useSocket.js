import { useEffect, useState, useCallback } from "react";
import { getSocket, joinMatchRoom, leaveMatchRoom } from "../socket/socket";

export const useSocket = (matchId = null) => {
  const [isConnected, setIsConnected] = useState(false);
  const [matchUpdate, setMatchUpdate] = useState(null);
  const [overlayEvent, setOverlayEvent] = useState(null);
  const [teamIntro, setTeamIntro] = useState(null);

  useEffect(() => {
    const socket = getSocket();

    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);
    const onMatchUpdate = (data) => setMatchUpdate(data);
    const onOverlayEvent = (data) => setOverlayEvent(data);
    const onTeamIntro = (data) => setTeamIntro(data);

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("match:update", onMatchUpdate);
    socket.on("overlay:event", onOverlayEvent);
    socket.on("overlay:teamIntro", onTeamIntro);

    if (matchId) {
      joinMatchRoom(matchId);
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("match:update", onMatchUpdate);
      socket.off("overlay:event", onOverlayEvent);
      socket.off("overlay:teamIntro", onTeamIntro);

      if (matchId) {
        leaveMatchRoom(matchId);
      }
    };
  }, [matchId]);

  const clearOverlayEvent = useCallback(() => setOverlayEvent(null), []);
  const clearTeamIntro = useCallback(() => setTeamIntro(null), []);

  return {
    isConnected,
    matchUpdate,
    overlayEvent,
    teamIntro,
    clearOverlayEvent,
    clearTeamIntro,
  };
};
