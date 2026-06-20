import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { FiPlus } from "react-icons/fi";
import { playerAPI } from "../../api/player.api";
import { teamAPI } from "../../api/team.api";
import toast from "react-hot-toast";
import { PlayerCard } from "../../components/players/PlayerCard";

export default function Players() {
  // State declarations
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);
  const [loading, setLoading] = useState(false); // ✅ Added loading state
  const [error, setError] = useState(null); // ✅ Added error state
  const [formData, setFormData] = useState({
    name: "",
    role: "Batsman",
    battingStyle: "Right-handed",
    bowlingStyle: "Right-arm fast",
    jerseyNumber: "",
    teamId: "",
  });

  // ✅ Improved fetchPlayers with proper error handling and response parsing
  const fetchPlayers = useCallback(async () => {
    console.log("🔵 Fetching players...");

    try {
      setLoading(true);
      setError(null);

      const response = await playerAPI.getPlayers();
      console.log("📦 Players API Response:", response);

      // Handle different response formats
      let playersData = [];

      if (Array.isArray(response)) {
        playersData = response;
        console.log(`✅ Found ${playersData.length} players (direct array)`);
      } else if (response && typeof response === "object") {
        // Check for common API response patterns
        if (response.data && Array.isArray(response.data)) {
          playersData = response.data;
          console.log(
            `✅ Found ${playersData.length} players in response.data`,
          );
        } else if (response.players && Array.isArray(response.players)) {
          playersData = response.players;
          console.log(
            `✅ Found ${playersData.length} players in response.players`,
          );
        } else if (response.items && Array.isArray(response.items)) {
          playersData = response.items;
          console.log(
            `✅ Found ${playersData.length} players in response.items`,
          );
        } else {
          console.warn(
            "⚠️ Unexpected players response structure:",
            Object.keys(response),
          );
          // Try to see if response itself is the data
          if (response._id || response.name) {
            // Single player object returned
            playersData = [response];
            console.log("✅ Single player object received, wrapped in array");
          } else {
            playersData = [];
          }
        }
      } else {
        console.warn("⚠️ Unexpected response type:", typeof response);
        playersData = [];
      }

      console.log(`🎯 Final players count: ${playersData.length}`);
      if (playersData.length > 0) {
        console.log("Sample player:", playersData[0]);
      }

      setPlayers(playersData);

      if (playersData.length === 0) {
        toast.custom(
          (t) => (
            <div className='bg-yellow-500 text-white p-3 rounded shadow-lg'>
              No players found. Create your first player!
            </div>
          ),
          { duration: 3000 },
        );
      }
    } catch (error) {
      console.error("🔴 Error fetching players:", error);
      console.error("Error details:", {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
      });

      setError(error.message);
      toast.error(error.response?.data?.message || "Failed to load players");
      setPlayers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ Improved fetchTeams
  const fetchTeams = useCallback(async () => {
    console.log("🔵 Fetching teams...");

    try {
      const response = await teamAPI.getTeams();
      console.log("📦 Teams API Response:", response);

      let teamsData = [];

      if (Array.isArray(response)) {
        teamsData = response;
      } else if (response && typeof response === "object") {
        if (response.data && Array.isArray(response.data)) {
          teamsData = response.data;
        } else if (response.teams && Array.isArray(response.teams)) {
          teamsData = response.teams;
        } else {
          teamsData = [];
        }
      }

      console.log(`✅ Found ${teamsData.length} teams`);
      setTeams(teamsData);
    } catch (error) {
      console.error("🔴 Error fetching teams:", error);
      toast.error("Failed to load teams");
      setTeams([]);
    }
  }, []);

  // ✅ Fixed useEffect with proper dependencies and cleanup
  useEffect(() => {
    let isMounted = true;

    const initializeData = async () => {
      console.log("🟠 Initializing Players page...");

      if (isMounted) {
        await Promise.all([fetchPlayers(), fetchTeams()]);
      }

      console.log("🟢 Initialization complete");
    };

    initializeData();

    return () => {
      isMounted = false;
      console.log("🔴 Players component unmounted");
    };
  }, [fetchPlayers, fetchTeams]);

  // ✅ Debug effect to track players state changes
  useEffect(() => {
    console.log(`📊 Players state updated: ${players.length} players`);
    if (players.length > 0) {
      console.log(
        "Players list:",
        players.map((p) => ({
          id: p._id,
          name: p.name,
          role: p.role,
        })),
      );
    }
  }, [players]);

  // ✅ Handle form submit with proper error handling
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      toast.error("Player name is required");
      return;
    }

    try {
      setLoading(true);

      if (editingPlayer) {
        await playerAPI.updatePlayer(editingPlayer._id, formData);
        toast.success("Player updated successfully");
      } else {
        await playerAPI.createPlayer(formData);
        toast.success("Player created successfully");
      }

      // Close modal and reset form
      setShowModal(false);
      setEditingPlayer(null);
      setFormData({
        name: "",
        role: "BOWLER",
        battingStyle: "Right-handed",
        bowlingStyle: "Right-arm fast",
        jerseyNumber: "",
        teamId: "",
      });

      // Refresh players list
      await fetchPlayers();
    } catch (error) {
      console.error("Failed to save player:", error);
      toast.error(error.response?.data?.message || "Failed to save player");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Handle delete with confirmation
  const handleDelete = async (playerId) => {
    if (window.confirm("Are you sure you want to delete this player?")) {
      try {
        setLoading(true);
        await playerAPI.deletePlayer(playerId);
        toast.success("Player deleted successfully");
        await fetchPlayers();
      } catch (error) {
        console.error("Failed to delete player:", error);
        toast.error(error.response?.data?.message || "Failed to delete player");
      } finally {
        setLoading(false);
      }
    }
  };

  // ✅ Handle edit player
  const handleEdit = (player) => {
    console.log("✏️ Editing player:", player);
    setEditingPlayer(player);
    setFormData({
      name: player.name || "",
      role: player.role || "Batsman",
      battingStyle: player.battingStyle || "Right-handed",
      bowlingStyle: player.bowlingStyle || "Right-arm fast",
      jerseyNumber: player.jerseyNumber || "",
      teamId: player.teamId || "",
    });
    setShowModal(true);
  };

  // ✅ Handle add new player
  const handleAddNew = () => {
    setEditingPlayer(null);
    setFormData({
      name: "",
      role: "BOWLER",
      battingStyle: "Right-handed",
      bowlingStyle: "Right-arm fast",
      jerseyNumber: "",
      teamId: "",
    });
    setShowModal(true);
  };

  // ✅ Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ✅ Error state display
  if (error && players.length === 0 && !loading) {
    return (
      <div className='space-y-6'>
        <div className='flex justify-between items-center'>
          <h1 className='text-2xl font-display font-bold'>
            Players Management
          </h1>
          <button
            onClick={handleAddNew}
            className='btn-primary flex items-center'
          >
            <FiPlus className='mr-2' />
            Add Player
          </button>
        </div>
        <div className='text-center py-12 glass-card'>
          <div className='text-red-500 text-4xl mb-4'>⚠️</div>
          <h3 className='text-xl font-bold mb-2'>Error Loading Players</h3>
          <p className='text-gray-400 mb-4'>{error}</p>
          <button onClick={fetchPlayers} className='btn-primary'>
            Try Again
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex justify-between items-center'>
        <h1 className='text-2xl font-display font-bold'>Players Management</h1>
        <button
          onClick={handleAddNew}
          className='btn-primary flex items-center'
          disabled={loading}
        >
          <FiPlus className='mr-2' />
          Add Player
        </button>
      </div>

      {/* Loading State */}
      {loading && players.length === 0 && (
        <div className='flex justify-center items-center py-12'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-sports-accent'></div>
          <p className='ml-3 text-gray-400'>Loading players...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && players.length === 0 && !error && (
        <div className='text-center py-12 glass-card'>
          <div className='text-6xl mb-4'>🏏</div>
          <h3 className='text-xl font-bold mb-2'>No Players Found</h3>
          <p className='text-gray-400 mb-4'>
            Get started by adding your first player
          </p>
          <button onClick={handleAddNew} className='btn-primary'>
            Add Your First Player
          </button>
        </div>
      )}

      {/* Players Grid */}
      {!loading && players.length > 0 && (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'>
          {players.map((player) => (
            <PlayerCard
              key={player._id || player.id}
              player={player}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className='fixed inset-0 bg-black/80 flex items-center justify-center z-50'>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className='glass-card w-full max-w-md p-6 max-h-[90vh] overflow-y-auto'
          >
            <h2 className='text-2xl font-bold mb-4'>
              {editingPlayer ? "Edit Player" : "Add Player"}
            </h2>

            <form onSubmit={handleSubmit} className='space-y-4'>
              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Player Name *
                </label>
                <input
                  type='text'
                  name='name'
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  className='w-full bg-sports-border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sports-accent'
                  disabled={loading}
                />
              </div>

              <div>
                <label className='block text-sm text-gray-400 mb-1'>Role</label>
                <select
                  name='role'
                  value={formData.role}
                  onChange={handleInputChange}
                  className='w-full bg-sports-border rounded-lg p-2'
                  disabled={loading}
                >
                  <option value='BATSMAN'>Batsman</option>
                  <option value='BOWLER'>Bowler</option>
                  <option value='ALLROUNDER'>All-rounder</option>
                  <option value='WICKETKEEPER'>Wicket-keeper</option>
                </select>
              </div>

              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Batting Style
                </label>
                <select
                  name='battingStyle'
                  value={formData.battingStyle}
                  onChange={handleInputChange}
                  className='w-full bg-sports-border rounded-lg p-2'
                  disabled={loading}
                >
                  <option value='Right-handed'>Right-handed</option>
                  <option value='Left-handed'>Left-handed</option>
                </select>
              </div>

              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Bowling Style
                </label>
                <select
                  name='bowlingStyle'
                  value={formData.bowlingStyle}
                  onChange={handleInputChange}
                  className='w-full bg-sports-border rounded-lg p-2'
                  disabled={loading}
                >
                  <option value='Right-arm fast'>Right-arm fast</option>
                  <option value='Right-arm medium'>Right-arm medium</option>
                  <option value='Right-arm off-spin'>Right-arm off-spin</option>
                  <option value='Right-arm leg-spin'>Right-arm leg-spin</option>
                  <option value='Left-arm fast'>Left-arm fast</option>
                  <option value='Left-arm spin'>Left-arm spin</option>
                </select>
              </div>

              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Jersey Number
                </label>
                <input
                  type='number'
                  name='jerseyNumber'
                  value={formData.jerseyNumber}
                  onChange={handleInputChange}
                  className='w-full bg-sports-border rounded-lg p-2'
                  disabled={loading}
                />
              </div>

              <div>
                <label className='block text-sm text-gray-400 mb-1'>Team</label>
                <select
                  name='teamId'
                  value={formData.teamId}
                  onChange={handleInputChange}
                  className='w-full bg-sports-border rounded-lg p-2'
                  disabled={loading}
                >
                  <option value=''>Select Team</option>
                  {teams.map((team) => (
                    <option key={team._id} value={team._id}>
                      {team.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className='flex gap-3 pt-4'>
                <button
                  type='submit'
                  className='btn-primary flex-1'
                  disabled={loading}
                >
                  {loading ? "Saving..." : editingPlayer ? "Update" : "Create"}
                </button>
                <button
                  type='button'
                  onClick={() => setShowModal(false)}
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
