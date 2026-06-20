import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { FiPlus, FiCalendar, FiAward, FiClock } from "react-icons/fi";
import { matchAPI } from "../../api/match.api";
import { teamAPI } from "../../api/team.api";
import { tournamentAPI } from "../../api/tournament.api";
import toast from "react-hot-toast";
import { MatchCard } from "../../components/matches/MatchCard";

// Match Status Enum
const MATCH_STATUS = {
  UPCOMING: "UPCOMING",
  LIVE: "LIVE",
  PAUSED: "PAUSED",
  COMPLETED: "COMPLETED",
};
export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ✅ Fixed: Separate tournamentId and tournamentName
  const [formData, setFormData] = useState({
    tournamentId: "", // ← Store tournament ID
    tournamentName: "", // ← Will be auto-filled from selected tournament
    teamAId: "",
    teamBId: "",
    venue: "",
    totalOvers: 20,
    date: new Date().toISOString().slice(0, 16),
  });

  const isMounted = useRef(true);

  const fetchMatches = useCallback(async () => {
    console.log("🔵 Fetching matches...");

    try {
      setLoading(true);
      setError(null);

      const response = await matchAPI.getMatches({});
      console.log("Matches API Response:", response);

      let matchesData = [];
      if (response?.data && Array.isArray(response.data)) {
        matchesData = response.data;
      } else if (Array.isArray(response)) {
        matchesData = response;
      } else if (response?.matches && Array.isArray(response.matches)) {
        matchesData = response.matches;
      } else {
        matchesData = [];
      }

      console.log(`✅ Found ${matchesData.length} matches`);

      if (isMounted.current) {
        setMatches(matchesData);
      }
    } catch (error) {
      console.error("Failed to fetch matches:", error);
      if (isMounted.current) {
        setError(error.message);
        toast.error(error.response?.data?.message || "Failed to load matches");
        setMatches([]);
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  }, []);

  const fetchTeams = useCallback(async () => {
    console.log("🔵 Fetching teams...");

    try {
      const response = await teamAPI.getTeams();
      // console.log("Teams API Response:", response);

      let teamsData = [];
      if (response?.data && Array.isArray(response.data)) {
        teamsData = response.data;
      } else if (Array.isArray(response)) {
        teamsData = response;
      } else if (response?.teams && Array.isArray(response.teams)) {
        teamsData = response.teams;
      } else {
        teamsData = [];
      }

      // console.log(`✅ Found ${teamsData.length} teams`);

      if (isMounted.current) {
        setTeams(teamsData);
      }
    } catch (error) {
      console.error("Failed to fetch teams:", error);
      if (isMounted.current) {
        toast.error("Failed to load teams");
        setTeams([]);
      }
    }
  }, []);

  const fetchTournaments = useCallback(async () => {
    // console.log("🔵 Fetching tournaments...");

    try {
      const response = await tournamentAPI.getTournaments();
      // console.log("Tournaments API Response:", response);

      let tournamentsData = [];
      if (response?.data && Array.isArray(response.data)) {
        tournamentsData = response.data;
      } else if (Array.isArray(response)) {
        tournamentsData = response;
      } else if (response?.tournaments && Array.isArray(response.tournaments)) {
        tournamentsData = response.tournaments;
      } else {
        tournamentsData = [];
      }

      // console.log(`✅ Found ${tournamentsData.length} tournaments`);

      if (isMounted.current) {
        setTournaments(tournamentsData);
      }
    } catch (error) {
      console.error("Failed to fetch tournaments:", error);
      if (isMounted.current) {
        toast.error("Failed to load tournaments");
        setTournaments([]);
      }
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;

    const initializeData = async () => {
      try {
        await Promise.all([fetchMatches(), fetchTeams(), fetchTournaments()]);
      } catch (error) {
        console.error("Error loading initial data:", error);
      }
    };

    initializeData();

    return () => {
      isMounted.current = false;
    };
  }, [fetchMatches, fetchTeams, fetchTournaments]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ✅ Fixed: Handle tournament selection properly
  const handleTournamentChange = (tournamentId) => {
    console.log("Selected tournament ID:", tournamentId);

    const selectedTournament = tournaments.find((t) => t._id === tournamentId);
    console.log("Selected tournament:", selectedTournament);

    if (selectedTournament) {
      setFormData((prev) => ({
        ...prev,
        tournamentId: selectedTournament._id, // Store ID
        tournamentName: selectedTournament.name, // Store name for backend
      }));
    } else {
      // Reset if no tournament selected
      setFormData((prev) => ({
        ...prev,
        tournamentId: "",
        tournamentName: "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.tournamentId) {
      toast.error("Please select a tournament");
      return;
    }

    if (!formData.teamAId) {
      toast.error("Team A is required");
      return;
    }

    if (!formData.teamBId) {
      toast.error("Team B is required");
      return;
    }

    if (formData.teamAId === formData.teamBId) {
      toast.error("Teams cannot be the same");
      return;
    }

    if (!formData.venue.trim()) {
      toast.error("Venue is required");
      return;
    }

    if (formData.totalOvers <= 0) {
      toast.error("Valid total overs is required");
      return;
    }

    const teamA = teams.find((t) => t._id === formData.teamAId);
    const teamB = teams.find((t) => t._id === formData.teamBId);
    console.log(teamA);
    if (!teamA || !teamB) {
      toast.error("Invalid team selection");
      return;
    }

    try {
      setLoading(true);

      const matchData = {
        tournamentName: formData.tournamentName, // ← Send tournament name
        teamA: {
          _id: teamA._id,
          name: teamA.name,
          logo: teamA.logo || "",
        },
        teamB: {
          _id: teamB._id,
          name: teamB.name,
          logo: teamB.logo || "",
        },
        venue: formData.venue,
        totalOvers: formData.totalOvers,
        date: new Date(formData.date).toISOString(),
        status: "UPCOMING",
      };

      console.log("Sending match data:", matchData);

      const response = await matchAPI.createMatch(matchData);
      console.log("Create match response:", response);

      toast.success("Match created successfully");

      setShowModal(false);
      setFormData({
        tournamentId: "",
        tournamentName: "",
        teamAId: "",
        teamBId: "",
        venue: "",
        totalOvers: 20,
        date: new Date().toISOString().slice(0, 16),
      });

      await fetchMatches();
    } catch (error) {
      console.error("Failed to create match:", error);
      toast.error(error.response?.data?.message || "Failed to create match");
    } finally {
      setLoading(false);
    }
  };

  const liveMatches = matches.filter((m) => m.status === MATCH_STATUS.LIVE);
  const upcomingMatches = matches.filter(
    (m) => m.status === MATCH_STATUS.UPCOMING,
  );
  const pausedMatches = matches.filter((m) => m.status === MATCH_STATUS.PAUSED);
  const completedMatches = matches.filter(
    (m) => m.status === MATCH_STATUS.COMPLETED,
  );

  if (loading && matches.length === 0) {
    return (
      <div className='flex justify-center items-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-sports-accent'></div>
        <p className='ml-3 text-gray-400'>Loading matches...</p>
      </div>
    );
  }

  if (error && matches.length === 0) {
    return (
      <div className='space-y-6'>
        <div className='flex justify-between items-center'>
          <h1 className='text-2xl font-display font-bold'>Matches</h1>
          <button
            onClick={() => setShowModal(true)}
            className='btn-primary flex items-center'
          >
            <FiPlus className='mr-2' />
            Create Match
          </button>
        </div>
        <div className='text-center py-12 glass-card'>
          <div className='text-red-500 text-4xl mb-4'>⚠️</div>
          <h3 className='text-xl font-bold mb-2'>Error Loading Matches</h3>
          <p className='text-gray-400 mb-4'>{error}</p>
          <button onClick={fetchMatches} className='btn-primary'>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className='space-y-8'>
      <div className='flex justify-between items-center'>
        <div>
          <h1 className='text-2xl font-display font-bold'>Matches</h1>
          <p className='text-gray-400 text-sm mt-1'>
            Manage all cricket matches
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className='btn-primary flex items-center gap-2'
          disabled={loading}
        >
          <FiPlus size={18} />
          Create Match
        </button>
      </div>

      {!loading && matches.length === 0 && !error && (
        <div className='text-center py-12 glass-card'>
          <div className='text-6xl mb-4'>🏏</div>
          <h3 className='text-xl font-bold mb-2'>No Matches Found</h3>
          <p className='text-gray-400 mb-4'>
            Get started by creating your first match
          </p>
          <button onClick={() => setShowModal(true)} className='btn-primary'>
            Create Your First Match
          </button>
        </div>
      )}

      {liveMatches.length > 0 && (
        <div>
          <h2 className='text-xl font-bold mb-4 flex items-center gap-2'>
            <div className='w-2 h-2 bg-red-500 rounded-full animate-pulse'></div>
            Live Matches ({liveMatches.length})
          </h2>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {liveMatches.map((match) => (
              <MatchCard key={match._id} match={match} />
            ))}
          </div>
        </div>
      )}

      {pausedMatches.length > 0 && (
        <div>
          <h2 className='text-xl font-bold mb-4 flex items-center gap-2'>
            <FiClock className='text-yellow-500' />
            Paused Matches ({pausedMatches.length})
          </h2>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {pausedMatches.map((match) => (
              <MatchCard key={match._id} match={match} />
            ))}
          </div>
        </div>
      )}

      {upcomingMatches.length > 0 && (
        <div>
          <h2 className='text-xl font-bold mb-4 flex items-center gap-2'>
            <FiCalendar />
            Upcoming Matches ({upcomingMatches.length})
          </h2>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {upcomingMatches.map((match) => (
              <MatchCard key={match._id} match={match} />
            ))}
          </div>
        </div>
      )}

      {completedMatches.length > 0 && (
        <div>
          <h2 className='text-xl font-bold mb-4 flex items-center gap-2'>
            <FiAward />
            Completed Matches ({completedMatches.length})
          </h2>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {completedMatches.map((match) => (
              <MatchCard key={match._id} match={match} />
            ))}
          </div>
        </div>
      )}

      {/* Create Match Modal */}
      {showModal && (
        <div className='fixed inset-0 bg-black/80 flex items-center justify-center z-50'>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className='glass-card w-full max-w-md p-6 max-h-[90vh] overflow-y-auto'
          >
            <div className='flex justify-between items-center mb-4'>
              <h2 className='text-2xl font-bold'>Create New Match</h2>
              <button
                onClick={() => setShowModal(false)}
                className='text-gray-400 hover:text-white transition-colors'
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className='space-y-4'>
              {/* ✅ Fixed Tournament Selection */}
              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Tournament <span className='text-red-500'>*</span>
                </label>
                <select
                  required
                  value={formData.tournamentId} // ← Use tournamentId, not tournamentName
                  onChange={(e) => handleTournamentChange(e.target.value)}
                  className='w-full bg-sports-border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sports-accent'
                  disabled={loading}
                >
                  <option value=''>Select Tournament</option>
                  {tournaments.map((tournament) => (
                    <option key={tournament._id} value={tournament._id}>
                      {tournament.name} ({tournament.season || "No season"})
                    </option>
                  ))}
                </select>

                {/* Debug info */}
                {formData.tournamentId && (
                  <p className='text-xs text-green-500 mt-1'>
                    ✓ Selected: {formData.tournamentName}
                  </p>
                )}

                {tournaments.length === 0 && (
                  <p className='text-xs text-yellow-500 mt-1'>
                    No tournaments found. Please create a tournament first.
                  </p>
                )}
              </div>

              {/* Team A Selection */}
              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Team A <span className='text-red-500'>*</span>
                </label>
                <select
                  name='teamAId'
                  required
                  value={formData.teamAId}
                  onChange={handleInputChange}
                  className='w-full bg-sports-border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sports-accent'
                  disabled={loading}
                >
                  <option value=''>Select Team A</option>
                  {teams.map((team) => (
                    <option key={team._id} value={team._id}>
                      {team.name} ({team.shortName})
                    </option>
                  ))}
                </select>
              </div>

              {/* Team B Selection */}
              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Team B <span className='text-red-500'>*</span>
                </label>
                <select
                  name='teamBId'
                  required
                  value={formData.teamBId}
                  onChange={handleInputChange}
                  className='w-full bg-sports-border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sports-accent'
                  disabled={loading}
                >
                  <option value=''>Select Team B</option>
                  {teams.map((team) => (
                    <option key={team._id} value={team._id}>
                      {team.name} ({team.shortName})
                    </option>
                  ))}
                </select>
              </div>

              {formData.teamAId &&
                formData.teamBId &&
                formData.teamAId === formData.teamBId && (
                  <p className='text-xs text-red-500 -mt-2'>
                    ⚠️ Team A and Team B cannot be the same
                  </p>
                )}

              {/* Venue */}
              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Venue <span className='text-red-500'>*</span>
                </label>
                <input
                  type='text'
                  name='venue'
                  required
                  value={formData.venue}
                  onChange={handleInputChange}
                  className='w-full bg-sports-border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sports-accent'
                  placeholder='e.g., Shere Bangla National Stadium'
                  disabled={loading}
                />
              </div>

              {/* Total Overs */}
              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Total Overs <span className='text-red-500'>*</span>
                </label>
                <input
                  type='number'
                  name='totalOvers'
                  required
                  min='1'
                  max='50'
                  step='1'
                  value={formData.totalOvers}
                  onChange={handleInputChange}
                  className='w-full bg-sports-border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sports-accent'
                  disabled={loading}
                />
              </div>

              {/* Date & Time */}
              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Date & Time <span className='text-red-500'>*</span>
                </label>
                <input
                  type='datetime-local'
                  name='date'
                  required
                  value={formData.date}
                  onChange={handleInputChange}
                  className='w-full bg-sports-border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sports-accent'
                  disabled={loading}
                />
              </div>

              <div className='flex gap-3 pt-4'>
                <button
                  type='submit'
                  className='btn-primary flex-1'
                  disabled={
                    loading ||
                    (formData.teamAId &&
                      formData.teamBId &&
                      formData.teamAId === formData.teamBId)
                  }
                >
                  {loading ? "Creating..." : "Create Match"}
                </button>
                <button
                  type='button'
                  onClick={() => {
                    setShowModal(false);
                    setFormData({
                      tournamentId: "",
                      tournamentName: "",
                      teamAId: "",
                      teamBId: "",
                      venue: "",
                      totalOvers: 20,
                      date: new Date().toISOString().slice(0, 16),
                    });
                  }}
                  className='flex-1 bg-sports-border text-white p-2 rounded-lg font-bold hover:bg-sports-border/80 transition-colors'
                  disabled={loading}
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
