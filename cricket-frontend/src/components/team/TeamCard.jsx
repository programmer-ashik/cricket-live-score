// frontend/src/components/teams/TeamCard.jsx
import { useState } from "react";
import { motion } from "framer-motion";
import { teamAPI } from "../../api/team.api";
import toast from "react-hot-toast";

export const TeamCard = ({ team, onEdit, onDelete, onTeamUpdate }) => {
  const [selectCaptainModal, setSelectCaptainModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedCaptainId, setSelectedCaptainId] = useState("");

  // ✅ team.players থেকেই players পাওয়া যাচ্ছে (populate করা আছে)
  const teamPlayers = team.players || [];

  // Modal খোলার সময় current captain pre-select করুন
  const openModal = () => {
    setSelectedCaptainId(team.captainId?._id || team.captainId || "");
    setSelectCaptainModal(true);
  };

  // Captain Assign করার ফাংশন
  const handleAssignCaptain = async () => {
    if (!selectedCaptainId) {
      toast.error("Please select a player");
      return;
    }

    try {
      setSubmitting(true);

      // API call to assign captain
      await teamAPI.setTeamCaptain(team._id, selectedCaptainId);

      toast.success("Captain assigned successfully");
      setSelectCaptainModal(false);
      setSelectedCaptainId("");

      // Refresh team data
      if (onTeamUpdate) {
        await onTeamUpdate();
      }
    } catch (error) {
      console.error("Failed to assign captain:", error);
      toast.error(error.response?.data?.message || "Failed to assign captain");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className='glass-card p-6'>
      {/* Header with Logo */}
      <div className='flex justify-between items-start mb-4'>
        <div className='w-16 h-16 bg-gradient-to-br from-sports-primary to-sports-accent rounded-full flex items-center justify-center text-2xl font-bold'>
          {team.logo ? (
            <img
              src={team.logo}
              alt={team.name}
              className='w-full h-full rounded-full object-cover'
            />
          ) : (
            team.shortName || team.name.charAt(0)
          )}
        </div>
        <div className='flex gap-2'>
          <button
            onClick={() => onEdit(team)}
            className='text-blue-400 hover:text-blue-300 transition-colors'
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(team._id)}
            className='text-red-400 hover:text-red-300 transition-colors'
          >
            Delete
          </button>
        </div>
      </div>

      {/* Team Name */}
      <h3 className='text-xl font-bold'>{team.name}</h3>
      <p className='text-gray-400 text-sm'>{team.shortName}</p>

      {/* Coach (if exists) */}
      {team.coach && (
        <p className='text-gray-400 text-xs mt-1'>Coach: {team.coach}</p>
      )}

      {/* Captain Section */}
      <div className='mt-4 pt-4 border-t border-sports-border'>
        <div className='flex justify-between items-center'>
          <span className='text-gray-400 text-sm'>Captain:</span>
          {team.captain ? (
            <div className='flex items-center gap-2'>
              <span className='font-medium text-sports-accent'>
                {team.captain.name || "Captain"}
              </span>
              <button
                onClick={openModal}
                className='text-xs text-blue-400 hover:text-blue-300'
              >
                Change
              </button>
            </div>
          ) : (
            <div className='flex items-center gap-2'>
              <span className='text-yellow-500 text-sm'>Not assigned</span>
              {teamPlayers.length > 0 && (
                <button
                  onClick={openModal}
                  className='text-xs bg-sports-accent text-white py-1 px-2 rounded hover:bg-sports-accent/80 transition-colors'
                >
                  Assign Captain
                </button>
              )}
            </div>
          )}
        </div>

        {/* Players Count */}
        <div className='mt-2 flex justify-between text-sm'>
          <span className='text-gray-400'>Players:</span>
          <span>{teamPlayers.length}</span>
        </div>

        {/* Player List - team.players থেকে দেখানো হচ্ছে */}
        {teamPlayers.length > 0 && (
          <div className='mt-2'>
            <div className='text-xs text-gray-500 mb-1'>Players:</div>
            <div className='space-y-1 max-h-32 overflow-y-auto'>
              {teamPlayers.slice(0, 5).map((player) => (
                <div key={player._id} className='flex justify-between text-xs'>
                  <span className='text-gray-300'>
                    {player.name}
                    {player.jerseyNumber && ` (#${player.jerseyNumber})`}
                  </span>
                  <span className='text-gray-500'>{player.role}</span>
                </div>
              ))}
              {teamPlayers.length > 5 && (
                <div className='text-xs text-gray-500'>
                  +{teamPlayers.length - 5} more players
                </div>
              )}
            </div>
          </div>
        )}

        {/* Add Player Button */}
        <button
          onClick={() => {
            window.location.href = `/players?teamId=${team._id}`;
          }}
          className='mt-3 w-full text-sm bg-sports-border hover:bg-sports-border/80 text-white p-2 rounded-lg transition-colors'
        >
          + Add Player to this Team
        </button>
      </div>

      {/* ==================== CAPTAIN ASSIGN MODAL ==================== */}
      {selectCaptainModal && (
        <div className='fixed inset-0 bg-black/80 flex items-center justify-center z-50'>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className='glass-card w-full max-w-md p-6'
          >
            <h2 className='text-2xl font-bold mb-4'>
              Assign Captain for {team.name}
            </h2>

            <div className='space-y-4'>
              {/* Player Selection Dropdown - team.players ব্যবহার করছি */}
              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Select Captain
                </label>

                {teamPlayers.length === 0 ? (
                  <div className='text-center py-4 bg-sports-border rounded-lg'>
                    <p className='text-yellow-500 text-sm'>
                      ⚠️ No players found in this team.
                    </p>
                    <p className='text-gray-400 text-xs mt-1'>
                      Please add players to this team first.
                    </p>
                    <button
                      onClick={() => {
                        setSelectCaptainModal(false);
                        window.location.href = `/players?teamId=${team._id}`;
                      }}
                      className='mt-2 text-xs bg-sports-accent text-white py-1 px-3 rounded'
                    >
                      Add Players
                    </button>
                  </div>
                ) : (
                  <select
                    value={selectedCaptainId}
                    onChange={(e) => setSelectedCaptainId(e.target.value)}
                    className='w-full bg-sports-border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sports-accent'
                    disabled={submitting}
                  >
                    <option value=''>-- Select a player --</option>
                    {teamPlayers.map((player) => (
                      <option key={player._id} value={player._id}>
                        {player.name} ({player.role})
                        {player.jerseyNumber
                          ? ` - #${player.jerseyNumber}`
                          : ""}
                      </option>
                    ))}
                  </select>
                )}

                {/* Current Captain Info */}
                {team.captainId && (
                  <p className='text-xs text-gray-400 mt-1'>
                    Current captain: {team.captainId.name}
                  </p>
                )}

                {/* Available Players Count */}
                {teamPlayers.length > 0 && (
                  <p className='text-xs text-gray-500 mt-1'>
                    {teamPlayers.length} player(s) available
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className='flex gap-3 pt-4'>
                <button
                  onClick={handleAssignCaptain}
                  disabled={
                    submitting || teamPlayers.length === 0 || !selectedCaptainId
                  }
                  className='btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  {submitting ? (
                    <span className='flex items-center justify-center gap-2'>
                      <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white'></div>
                      Assigning...
                    </span>
                  ) : (
                    "Assign Captain"
                  )}
                </button>
                <button
                  onClick={() => {
                    setSelectCaptainModal(false);
                    setSelectedCaptainId("");
                  }}
                  className='flex-1 bg-sports-border text-white p-2 rounded-lg font-bold hover:bg-sports-border/80 transition-colors'
                  disabled={submitting}
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
