import { useState, useEffect, useRef, useCallback } from "react";
import { getSocket } from "../socket/socket";
import toast from "react-hot-toast";
import { matchAPI } from "../api/match.api.js";

export const useMatch = (matchId) => {
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);

  const socketRef = useRef(null);
  const isMounted = useRef(true);
  const fetchInProgress = useRef(false);
  const matchIdRef = useRef(matchId); // ✅ Initial value set here

  // ✅ fetchMatch with useCallback
  const fetchMatch = useCallback(async () => {
    const currentMatchId = matchIdRef.current;

    if (!currentMatchId || fetchInProgress.current) return;

    fetchInProgress.current = true;
    setLoading(true);

    try {
      const response = await matchAPI.getMatch(currentMatchId);
      const matchData = response?.data || response;

      if (isMounted.current) {
        setMatch(matchData);
        setLastUpdate(new Date());
        setLoading(false);
      }
    } catch (error) {
      console.error("Failed to fetch match:", error);
      if (isMounted.current) {
        toast.error(error.response?.data?.message || "Failed to load match");
        setLoading(false);
      }
    } finally {
      fetchInProgress.current = false;
    }
  }, []); // ✅ Empty dependency - stable
  // ✅ Socket effect - Updated version
  useEffect(() => {
    const currentMatchId = matchIdRef.current;
    if (!currentMatchId) return;

    console.log("Setting up socket for match:", currentMatchId);
    isMounted.current = true;

    // Initial fetch
    fetchMatch();

    let socketInstance = null;

    try {
      socketInstance = getSocket();
      if (socketInstance) {
        socketRef.current = socketInstance;
      } else {
        console.error("Failed to initialize socket");
        return;
      }
    } catch (error) {
      console.error("Socket initialization error:", error);
      return;
    }

    // ✅ Join match room with "match_" prefix to match backend
    const joinMatchRoom = () => {
      if (socketInstance && isMounted.current && currentMatchId) {
        socketInstance.emit("join-match", currentMatchId);
        console.log("Joined match room:", `match_${currentMatchId}`);
      }
    };

    if (socketInstance.connected) {
      joinMatchRoom();
    } else {
      socketInstance.once("connect", joinMatchRoom);
    }

    // ✅ Handle match updates - DIRECT STATE UPDATE (no fetchMatch)
    const handleMatchUpdate = (data) => {
      if (
        (data.matchId === currentMatchId || data._id === currentMatchId) &&
        isMounted.current
      ) {
        console.log("🎯 Match update received via socket:", data.type);

        // ✅ DIRECTLY update state with received match data
        if (data.match) {
          console.log("Updating match with new data:", {
            runs: data.match.score?.runs,
            wickets: data.match.score?.wickets,
            striker: data.match.striker?.name,
            bowler: data.match.bowler?.name,
          });

          setMatch(data.match);
          setLastUpdate(new Date());
        } else {
          // Fallback: fetch fresh data
          console.log("No match data in socket, fetching...");
          fetchMatch();
        }
      }
    };

    socketInstance.on("match:update", handleMatchUpdate);

    return () => {
      console.log("Cleaning up socket for match:", currentMatchId);
      isMounted.current = false;
      if (socketRef.current) {
        socketRef.current.off("match:update", handleMatchUpdate);
        socketRef.current.emit("leave-match", currentMatchId);
      }
    };
  }, [matchId, fetchMatch]);
  // ✅ Other functions (addBall, undoLastBall, etc.)
  const addBall = useCallback(async (ballData) => {
    const currentMatchId = matchIdRef.current;
    if (!currentMatchId) return;

    try {
      const response = await matchAPI.addBall(currentMatchId, ballData);
      if (isMounted.current) {
        toast.success(ballData.message || "Ball added successfully");
      }
      console.log(response);
      return response;
    } catch (error) {
      console.error("Failed to add ball:", error);
      if (isMounted.current) {
        toast.error(error.response?.data?.message || "Failed to add ball");
      }
      throw error;
    }
  }, []);

  const undoLastBall = useCallback(async () => {
    const currentMatchId = matchIdRef.current;
    if (!currentMatchId) return;

    try {
      await matchAPI.undoLastBall(currentMatchId);
      if (isMounted.current) {
        toast.success("Last ball undone");
      }
      await fetchMatch();
    } catch (error) {
      console.error("Failed to undo:", error);
      if (isMounted.current) {
        toast.error("Failed to undo");
      }
      throw error;
    }
  }, [fetchMatch]);

  const updateMatchStatus = useCallback(
    async (status) => {
      const currentMatchId = matchIdRef.current;
      if (!currentMatchId) return;

      try {
        await matchAPI.updateMatchStatus(currentMatchId, status);
        if (isMounted.current) {
          toast.success(`Match ${status.toLowerCase()}`);
        }
        await fetchMatch();
      } catch (error) {
        console.error("Failed to update status:", error);
        if (isMounted.current) {
          toast.error("Failed to update match status");
        }
        throw error;
      }
    },
    [fetchMatch],
  );

  const switchInnings = useCallback(async () => {
    const currentMatchId = matchIdRef.current;
    if (!currentMatchId) return;

    try {
      await matchAPI.switchInnings(currentMatchId);
      if (isMounted.current) {
        toast.success("Innings switched");
      }
      await fetchMatch();
    } catch (error) {
      console.error("Failed to switch innings:", error);
      if (isMounted.current) {
        toast.error("Failed to switch innings");
      }
      throw error;
    }
  }, [fetchMatch]);

  const conductToss = useCallback(
    async (data) => {
      const currentMatchId = matchIdRef.current;
      if (!currentMatchId) return;

      try {
        await matchAPI.conductToss(currentMatchId, data);
        await fetchMatch();
      } catch (error) {
        console.error("Failed to update match:", error);
        if (isMounted.current) {
          toast.error("Failed to update match");
        }
        throw error;
      }
    },
    [fetchMatch],
  );

  const updatePlayer = useCallback(
    async (role, playerId) => {
      const currentMatchId = matchIdRef.current;
      if (!currentMatchId || !playerId) return;

      try {
        await matchAPI.setLivePlayers(currentMatchId, { [role]: playerId });
        if (isMounted.current) {
          toast.success(`${role} updated`);
        }
        await fetchMatch();
      } catch (error) {
        console.error(`Failed to update ${role}:`, error);
        if (isMounted.current) {
          toast.error("Failed to update player");
        }
        throw error;
      }
    },
    [fetchMatch],
  );

  // ✅ Socket effect
  useEffect(() => {
    const currentMatchId = matchIdRef.current;
    if (!currentMatchId) return;

    console.log("Setting up socket for match:", currentMatchId);
    isMounted.current = true;

    fetchMatch();

    let socketInstance = null;

    try {
      socketInstance = getSocket();
      if (socketInstance) {
        socketRef.current = socketInstance;
      } else {
        console.error("Failed to initialize socket");
        return;
      }
    } catch (error) {
      console.error("Socket initialization error:", error);
      return;
    }

    const joinMatchRoom = () => {
      if (socketInstance && isMounted.current && currentMatchId) {
        socketInstance.emit("join-match", currentMatchId);
        // console.log("Joined match room:", currentMatchId);
      }
    };

    if (socketInstance.connected) {
      joinMatchRoom();
    } else {
      socketInstance.once("connect", joinMatchRoom);
    }

    const handleMatchUpdate = (data) => {
      if (
        (data.matchId === currentMatchId || data._id === currentMatchId) &&
        isMounted.current
      ) {
        console.log("Match update received, refreshing...");
        fetchMatch();
      }
    };

    socketInstance.on("match:update", handleMatchUpdate);

    return () => {
      console.log("Cleaning up socket for match:", currentMatchId);
      isMounted.current = false;
      if (socketRef.current) {
        socketRef.current.off("match:update", handleMatchUpdate);
        socketRef.current.emit("leave-match", currentMatchId);
      }
    };
  }, [matchId, fetchMatch]); // ✅ matchId in dependency, not ref

  return {
    match,
    loading,
    lastUpdate,
    fetchMatch,
    addBall,
    undoLastBall,
    updateMatchStatus,
    switchInnings,
    conductToss,
    updatePlayer,
  };
};
