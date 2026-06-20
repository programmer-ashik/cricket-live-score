import { useState, useEffect, useCallback, useRef } from "react";
import { playerAPI, teamAPI } from "../api";

export const useTeams = (teamAId, teamBId) => {
  const [teams, setTeams] = useState({ teamA: [], teamB: [] });
  const [loading, setLoading] = useState(true);
  const isMounted = useRef(true);
  const isFetching = useRef(false);

  // ✅ Helper function to extract ID
  const extractId = useCallback((id) => {
    if (!id) return null;
    if (typeof id === "string") return id;
    if (typeof id === "object" && id?._id) return id._id;
    if (typeof id === "object" && id?.id) return id.id;
    return null;
  }, []);

  // ✅ Fixed fetchTeamPlayers with proper state management
  const fetchTeamPlayers = useCallback(
    async (teamId, teamKey) => {
      const extractedId = extractId(teamId);

      console.log(`🔍 Fetching players for ${teamKey}:`, { extractedId });

      if (!extractedId) {
        if (isMounted.current) {
          setTeams((prev) => ({ ...prev, [teamKey]: [] }));
        }
        return [];
      }

      try {
        let playersData = [];

        // Try to get players by team ID
        try {
          const playerResponse = await playerAPI.getPlayersByTeam(extractedId);
          playersData = Array.isArray(playerResponse?.data)
            ? playerResponse.data
            : Array.isArray(playerResponse)
              ? playerResponse
              : [];
        } catch (playerError) {
          // Fallback: Get team data
          const teamResponse = await teamAPI.getTeam(extractedId);
          const teamData = teamResponse?.data || teamResponse;
          if (teamData?.players && Array.isArray(teamData.players)) {
            playersData = teamData.players;
          }
        }

        if (isMounted.current) {
          // ✅ Use functional update to avoid stale closure
          setTeams((prev) => ({
            ...prev,
            [teamKey]: playersData,
          }));
        }

        return playersData;
      } catch (error) {
        console.error(`Failed to fetch players for ${teamKey}:`, error);
        if (isMounted.current) {
          setTeams((prev) => ({ ...prev, [teamKey]: [] }));
        }
        return [];
      }
    },
    [extractId],
  );

  // ✅ Fixed fetchAllTeams - no direct setState in effect
  const fetchAllTeams = useCallback(async () => {
    if (isFetching.current) return;

    isFetching.current = true;

    const extractedAId = extractId(teamAId);
    const extractedBId = extractId(teamBId);

    console.log("Fetching teams with IDs:", { extractedAId, extractedBId });

    // ✅ Use Promise.all to fetch in parallel
    const results = await Promise.all([
      fetchTeamPlayers(extractedAId, "teamA"),
      fetchTeamPlayers(extractedBId, "teamB"),
    ]);

    if (isMounted.current) {
      // ✅ Single state update after both fetches complete
      setLoading(false);
    }

    isFetching.current = false;
    return results;
  }, [teamAId, teamBId, extractId, fetchTeamPlayers]);

  // ✅ Fixed useEffect - properly structured
  useEffect(() => {
    isMounted.current = true;

    // ✅ Set loading using setTimeout to avoid sync update
    const timer = setTimeout(() => {
      if (isMounted.current) {
        setLoading(true);
      }
    }, 0);

    if (teamAId || teamBId) {
      fetchAllTeams();
    } else {
      // ✅ Use setTimeout for this state update too
      setTimeout(() => {
        if (isMounted.current) {
          setLoading(false);
        }
      }, 0);
    }

    return () => {
      clearTimeout(timer);
      isMounted.current = false;
    };
  }, [teamAId, teamBId, fetchAllTeams]); // ✅ Proper dependencies

  return { teams, loading };
};
