import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { FiPlus } from "react-icons/fi";
import { tournamentAPI } from "../../api/tournament.api";
import toast from "react-hot-toast";
import { GiTrophy } from "react-icons/gi";
import { SelectOptions } from "../../components/common/selectOptions";
import { PointsTable } from "../../components/common/PointsTable";
import { TournamentsCard } from "../../components/tournaments/TournamentsCard";
export default function Tournaments() {
  // State declarations
  const [tournaments, setTournaments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pointsTableData, setPointsTableData] = useState(null);
  const [selectedTournament, setSelectedTournament] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    season: new Date().getFullYear().toString(),
    format: "T20",
    status: "UPCOMING",
  });

  // Fetch tournaments
  const fetchTournaments = useCallback(async () => {
    try {
      setLoading(true);
      const response = await tournamentAPI.getTournaments();
      console.log("Full API Response:", response);

      let tournamentsData = [];
      if (Array.isArray(response)) {
        tournamentsData = response;
      } else if (response.data && Array.isArray(response.data)) {
        tournamentsData = response.data;
      } else if (response.tournaments && Array.isArray(response.tournaments)) {
        tournamentsData = response.tournaments;
      } else {
        console.error("Unexpected response format:", response);
        tournamentsData = [];
      }

      console.log("Extracted tournaments:", tournamentsData);
      setTournaments(tournamentsData);
    } catch (error) {
      console.error("Failed to fetch tournaments:", error);
      toast.error("Failed to load tournaments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTournaments();
  }, [fetchTournaments]);

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Tournament name is required");
      return;
    }

    try {
      setLoading(true);
      await tournamentAPI.createTournament(formData);
      toast.success("Tournament created successfully");

      setShowModal(false);
      setFormData({
        name: "",
        season: new Date().getFullYear().toString(),
        format: "T20",
        status: "UPCOMING",
      });

      await fetchTournaments();
    } catch (error) {
      console.error("Failed to create tournament:", error);
      toast.error(
        error.response?.data?.message || "Failed to create tournament",
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle view points table
  const handleViewPoints = async (tournament) => {
    try {
      setLoading(true);
      const points = await tournamentAPI.getPointsTable(tournament._id);

      const formattedData = points.map((team) => ({
        teamId: team.teamId,
        teamName: team.teamName,
        logo: team.logo,
        played: team.played,
        won: team.won,
        lost: team.lost,
        nr: team.nr,
        points: team.points,
        nrr: team.nrr,
        recentForm: team.recentForm || ["W", "W", "L", "W", "N"],
      }));

      setPointsTableData(formattedData);
      setSelectedTournament(tournament);
    } catch (error) {
      console.error("Failed to load points table:", error);
      toast.error("Failed to load points table");
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Close modal handler
  const handleCloseModal = () => {
    setShowModal(false);
    setFormData({
      name: "",
      season: new Date().getFullYear().toString(),
      format: "T20",
      status: "UPCOMING",
    });
  };

  // Close points table handler
  const handleClosePointsTable = () => {
    setPointsTableData(null);
    setSelectedTournament(null);
  };

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex justify-between items-center'>
        <h1 className='text-2xl font-display font-bold'>Tournaments</h1>
        <button
          onClick={() => setShowModal(true)}
          className='btn-primary flex items-center'
          disabled={loading}
        >
          <FiPlus className='mr-2' />
          Create Tournament
        </button>
      </div>

      {/* Loading State */}
      {loading && tournaments.length === 0 && (
        <div className='flex justify-center items-center py-12'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-sports-accent'></div>
        </div>
      )}

      {/* Tournaments Grid */}
      {!loading && tournaments.length === 0 ? (
        <div className='text-center py-12 glass-card'>
          <GiTrophy size={48} className='mx-auto text-gray-500 mb-4' />
          <p className='text-gray-400'>No tournaments found</p>
          <button
            onClick={() => setShowModal(true)}
            className='btn-primary mt-4'
          >
            Create Your First Tournament
          </button>
        </div>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-4 lg:grid-cols-4 gap-6'>
          {tournaments.map((tournament) => (
            <TournamentsCard
              key={tournament._id}
              tournament={tournament}
              onViewPoints={handleViewPoints}
            />
          ))}
        </div>
      )}

      {/* ✅ Points Table Modal - Fixed variable name */}
      {pointsTableData && (
        <PointsTable
          data={pointsTableData}
          onClose={handleClosePointsTable}
          title={`Points Table - ${selectedTournament?.name || "Tournament"}`}
        />
      )}

      {/* Create Tournament Modal */}
      {showModal && (
        <div className='fixed inset-0 bg-black/80 flex items-center justify-center z-50'>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className='glass-card w-full max-w-md p-6'
          >
            <h2 className='text-2xl font-bold mb-4'>Create Tournament</h2>
            <form onSubmit={handleSubmit} className='space-y-4'>
              {/* Tournament Name */}
              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Tournament Name *
                </label>
                <input
                  type='text'
                  name='name'
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  className='w-full bg-sports-border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sports-accent'
                  placeholder='e.g., ICC World Cup 2024'
                  disabled={loading}
                />
              </div>

              {/* Season */}
              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Season *
                </label>
                <input
                  type='text'
                  name='season'
                  required
                  value={formData.season}
                  onChange={handleInputChange}
                  className='w-full bg-sports-border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sports-accent'
                  placeholder='e.g., 2024'
                  disabled={loading}
                />
              </div>

              {/* Format Select */}
              <SelectOptions
                label='Format'
                name='format'
                value={formData.format}
                onChange={handleInputChange}
                options={["T20", "ODI", "TEST", "GROUP", "KNOCKOUT", "LEAGUE"]}
                disabled={loading}
              />

              {/* ✅ Status Select - Fixed value */}
              <SelectOptions
                label='Status'
                name='status'
                value={formData.status}
                onChange={handleInputChange}
                options={["UPCOMING", "ONGOING", "LIVE", "COMPLETED"]}
                disabled={loading}
              />

              {/* Action Buttons */}
              <div className='flex gap-3 pt-4'>
                <button
                  type='submit'
                  className='btn-primary flex-1'
                  disabled={loading}
                >
                  {loading ? "Creating..." : "Create Tournament"}
                </button>
                <button
                  type='button'
                  onClick={handleCloseModal}
                  className='flex-1 bg-sports-border text-white p-2 rounded-lg font-bold hover:bg-opacity-80 transition-colors'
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
