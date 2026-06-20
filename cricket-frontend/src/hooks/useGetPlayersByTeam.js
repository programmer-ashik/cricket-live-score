import { useEffect, useState } from "react";
import { playerAPI } from "../api";

export const useGetPlayersByTeam = (teamId) => {
  const [players, setPlayers] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeam = async () => {
      if (!teamId) return;

      try {
        const response = await playerAPI.getTeamPlayers(teamId);
        const teamData = response?.data || response || null;
        setPlayers(teamData);
      } catch (error) {
        console.error("Failed to fetch team:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTeam();
  }, [teamId]);

  return { players, loading };
};
