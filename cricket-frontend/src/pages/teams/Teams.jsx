import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { FiPlus } from "react-icons/fi";
import { teamAPI } from "../../api/team.api";
import { playerAPI } from "../../api/player.api";
import toast from "react-hot-toast";
import { TeamCard } from "../../components/team/TeamCard";
export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    shortName: "",
    logo: "",
  });

  // ✅ Solution 1: Use ref to prevent state updates after unmount
  const isMounted = useRef(true);

  // ✅ Solution 2: Batch state updates using useReducer or separate effects
  const fetchTeams = useCallback(async () => {
    console.log("🔵 Fetching teams...");

    try {
      setLoading(true);
      setError(null);

      const response = await teamAPI.getTeams();
      console.log("Teams API Response:", response);

      let teamsData = [];
      if (Array.isArray(response)) {
        teamsData = response;
      } else if (response?.data && Array.isArray(response.data)) {
        teamsData = response.data;
      } else if (response?.teams && Array.isArray(response.teams)) {
        teamsData = response.teams;
      } else {
        teamsData = [];
      }

      console.log(`✅ Found ${teamsData.length} teams`);

      // ✅ Only update if component is still mounted
      if (isMounted.current) {
        setTeams(teamsData);
      }
    } catch (error) {
      console.error("Failed to fetch teams:", error);
      if (isMounted.current) {
        setError(error.message);
        toast.error("Failed to load teams");
        setTeams([]);
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  }, []);

  const fetchPlayers = useCallback(async () => {
    console.log("🔵 Fetching players...");

    try {
      const response = await playerAPI.getPlayers();
      console.log("Players API Response:", response);
      let playersData = [];
      if (Array.isArray(response)) {
        playersData = response;
      } else if (response?.data && Array.isArray(response.data)) {
        playersData = response.data;
      } else if (response?.players && Array.isArray(response.players)) {
        playersData = response.players;
      } else {
        playersData = [];
      }

      console.log(`✅ Found ${playersData.length} players`);

      // ✅ Only update if component is still mounted
      if (isMounted.current) {
        setPlayers(playersData);
      }
    } catch (error) {
      console.error("Failed to fetch players:", error);
      if (isMounted.current) {
        toast.error("Failed to load players");
        setPlayers([]);
      }
    }
  }, []);
  // ✅ Solution 3: Use separate useEffect for initial data loading
  useEffect(() => {
    isMounted.current = true;

    // ✅ Solution 4: Use Promise.all to batch async operations
    const loadInitialData = async () => {
      try {
        await Promise.all([fetchTeams(), fetchPlayers()]);
      } catch (error) {
        console.error("Error loading initial data:", error);
      }
    };

    loadInitialData();

    return () => {
      isMounted.current = false;
    };
  }, [fetchTeams, fetchPlayers]);

  const handleDelete = async (teamId) => {
    if (window.confirm("Are you sure you want to delete this team?")) {
      try {
        setLoading(true);
        await teamAPI.deleteTeam(teamId);
        toast.success("Team deleted successfully");
        await fetchTeams();
      } catch (error) {
        console.error("Failed to delete team:", error);
        toast.error(error.response?.data?.message || "Failed to delete team");
      } finally {
        setLoading(false);
      }
    }
  };
  const handleEdit = (team) => {
    setEditingTeam(team);
    setFormData({
      name: team.name,
      shortName: team.shortName,
      logo: team.logo || "",
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Team name is required");
      return;
    }
    if (!formData.shortName.trim()) {
      toast.error("Short name is required");
      return;
    }

    try {
      setLoading(true);

      const teamData = {
        name: formData.name,
        shortName: formData.shortName.toUpperCase(),
        logo: formData.logo,
        coach: formData.coach,
      };

      if (editingTeam) {
        await teamAPI.updateTeam(editingTeam._id, teamData);
        toast.success("Team updated successfully");
      } else {
        await teamAPI.createTeam(teamData);
        toast.success("Team created successfully");
      }

      setShowModal(false);
      setEditingTeam(null);
      setFormData({ name: "", shortName: "", logo: "" });
      await fetchTeams();
    } catch (error) {
      console.error("Failed to save team:", error);
      toast.error(error.response?.data?.message || "Failed to save team");
    } finally {
      setLoading(false);
    }
  };

  if (loading && teams.length === 0) {
    return (
      <div className='flex justify-center items-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-sports-accent'></div>
      </div>
    );
  }

  if (error && teams.length === 0) {
    return (
      <div className='text-center py-12'>
        <div className='text-red-500 text-4xl mb-4'>⚠️</div>
        <h3 className='text-xl font-bold mb-2'>Error Loading Teams</h3>
        <p className='text-gray-400 mb-4'>{error}</p>
        <button onClick={fetchTeams} className='btn-primary'>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      <div className='flex justify-between items-center'>
        <h1 className='text-2xl font-display font-bold'>Teams Management</h1>
        <button
          onClick={() => {
            setEditingTeam(null);
            setFormData({ name: "", shortName: "", logo: "", captainId: "" });
            setShowModal(true);
          }}
          className='btn-primary flex items-center'
          disabled={loading}
        >
          <FiPlus className='mr-2' />
          Create Team
        </button>
      </div>
      {/* if team not found */}
      {!loading && teams.length === 0 && (
        <div className='text-center py-12 glass-card'>
          <div className='text-6xl mb-4'>🏏</div>
          <h3 className='text-xl font-bold mb-2'>No Teams Found</h3>
          <p className='text-gray-400 mb-4'>
            Get started by creating your first team
          </p>
          <button
            onClick={() => {
              setEditingTeam(null);
              setFormData({ name: "", shortName: "", logo: "", captainId: "" });
              setShowModal(true);
            }}
            className='btn-primary'
          >
            Create Your First Team
          </button>
        </div>
      )}
      {/* if loading is false show this TeamCard */}
      {!loading && teams.length > 0 && (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {teams.map((team) => (
            <TeamCard
              key={team._id}
              team={team}
              onEdit={handleEdit}
              onDelete={handleDelete}
              players={players}
              // onAssignCaptain={handleAssignCaptain}
            />
          ))}
        </div>
      )}

      {showModal && (
        <div className='fixed inset-0 bg-black/80 flex items-center justify-center z-50'>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className='glass-card w-full max-w-md p-6'
          >
            <h2 className='text-2xl font-bold mb-4'>
              {editingTeam ? "Edit Team" : "Create Team"}
            </h2>

            <form onSubmit={handleSubmit} className='space-y-4'>
              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Team Name *
                </label>
                <input
                  type='text'
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className='w-full bg-sports-border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sports-accent'
                  disabled={loading}
                />
              </div>

              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Short Name (3 letters) *
                </label>
                <input
                  type='text'
                  required
                  maxLength='3'
                  value={formData.shortName}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      shortName: e.target.value.toUpperCase(),
                    })
                  }
                  className='w-full bg-sports-border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sports-accent uppercase'
                  disabled={loading}
                />
                <p className='text-xs text-gray-500 mt-1'>
                  {3 - formData.shortName.length} characters remaining
                </p>
              </div>

              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Logo URL (Optional)
                </label>
                <input
                  type='text'
                  value={formData.logo}
                  onChange={(e) =>
                    setFormData({ ...formData, logo: e.target.value })
                  }
                  className='w-full bg-sports-border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sports-accent'
                  placeholder='https://example.com/logo.png'
                  disabled={loading}
                />
              </div>
              <div className='flex gap-3 pt-4'>
                <button
                  type='submit'
                  className='btn-primary flex-1'
                  disabled={loading}
                >
                  {loading ? "Saving..." : editingTeam ? "Update" : "Create"}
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
