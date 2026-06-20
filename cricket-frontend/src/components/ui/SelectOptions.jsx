import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiPlus, FiChevronDown, FiChevronUp } from "react-icons/fi";
import { tournamentAPI } from "../../api/tournament.api";
import { teamAPI } from "../../api/team.api";
import toast from "react-hot-toast";
import { TournamentCard } from "../../components/tournaments/TournamentsCard";
import { GiTrophy } from "react-icons/gi";

// ✅ Animated Select Component (without search)
const AnimatedSelect = ({ label, options = [], value, onChange, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt === value);

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block text-sm text-gray-400 mb-1">{label}</label>
      
      {/* Selected Value Button */}
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          w-full bg-sports-border rounded-lg p-2.5 text-left
          flex items-center justify-between
          focus:outline-none focus:ring-2 focus:ring-sports-accent
          transition-all duration-200
          ${disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-sports-border/80"}
        `}
      >
        <span className={!selectedOption ? "text-gray-400" : "text-white"}>
          {selectedOption || `Select ${label}`}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <FiChevronDown className="text-gray-400" />
        </motion.div>
      </button>

      {/* Dropdown Menu with Smooth Animation */}
      <AnimatePresence>
        {isOpen && !disabled && (
          <motion.div
            initial={{ opacity: 0, y: -15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.95 }}
            transition={{ 
              duration: 0.25, 
              ease: "easeInOut",
              type: "spring",
              stiffness: 300,
              damping: 25
            }}
            className="absolute z-50 w-full mt-1 bg-sports-border rounded-lg shadow-xl overflow-hidden"
          >
            <div className="py-1">
              {options.map((option, idx) => (
                <motion.button
                  key={option}
                  type="button"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ 
                    delay: idx * 0.05,
                    duration: 0.2,
                    ease: "easeOut"
                  }}
                  onClick={() => {
                    onChange({ target: { name: label.toLowerCase(), value: option } });
                    setIsOpen(false);
                  }}
                  className={`
                    w-full px-4 py-2.5 text-left transition-all duration-150
                    flex items-center justify-between
                    hover:bg-sports-accent/15
                    ${value === option ? "bg-sports-accent/20 border-l-2 border-sports-accent" : ""}
                  `}
                >
                  <span className={`text-sm ${value === option ? "text-sports-accent font-medium" : "text-gray-300"}`}>
                    {option}
                  </span>
                  {value === option && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 500 }}
                      className="text-green-500 text-sm"
                    >
                      ✓
                    </motion.span>
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function Tournaments() {
  // ... existing state declarations (same as before) ...
  const [tournaments, setTournaments] = useState([]);
  const [teams, setTeams] = useState([]);
  const [pointsTable, setPointsTable] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    season: new Date().getFullYear().toString(),
    format: "T20",
    status: "UPCOMING",
  });

  // ... existing fetchTournaments, fetchTeams, useEffect, handleSubmit, etc. ...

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

      {/* Loading State & Tournaments Grid (same as before) */}
      {/* ... */}

      {/* Create Tournament Modal */}
      {showModal && (
        <div className='fixed inset-0 bg-black/80 flex items-center justify-center z-50'>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className='glass-card w-full max-w-md p-6 max-h-[90vh] overflow-y-auto'
          >
            <h2 className='text-2xl font-bold mb-4'>Create Tournament</h2>
            
            <form onSubmit={handleSubmit} className='space-y-4'>
              {/* Tournament Name */}
              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Tournament Name *
                </label>
                <motion.input
                  type='text'
                  name='name'
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  whileFocus={{ scale: 1.01 }}
                  className='w-full bg-sports-border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sports-accent transition-all duration-200'
                  placeholder="e.g., ICC World Cup 2024"
                  disabled={loading}
                />
              </div>

              {/* Season */}
              <div>
                <label className='block text-sm text-gray-400 mb-1'>
                  Season *
                </label>
                <motion.input
                  type='text'
                  name='season'
                  required
                  value={formData.season}
                  onChange={handleInputChange}
                  whileFocus={{ scale: 1.01 }}
                  className='w-full bg-sports-border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sports-accent transition-all duration-200'
                  placeholder="e.g., 2024"
                  disabled={loading}
                />
              </div>

              {/* ✅ Animated Format Select */}
              <AnimatedSelect
                label="Format"
                options={["T20", "ODI", "TEST", "GROUP", "KNOCKOUT", "LEAGUE"]}
                value={formData.format}
                onChange={handleInputChange}
                disabled={loading}
              />

              {/* ✅ Animated Status Select */}
              <AnimatedSelect
                label="Status"
                options={["UPCOMING", "ONGOING", "LIVE", "COMPLETED"]}
                value={formData.status}
                onChange={handleInputChange}
                disabled={loading}
              />

              {/* Action Buttons */}
              <div className='flex gap-3 pt-4'>
                <motion.button
                  type='submit'
                  className='btn-primary flex-1'
                  disabled={loading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 400 }}
                >
                  {loading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                    />
                  ) : null}
                  {loading ? "Creating..." : "Create Tournament"}
                </motion.button>
                <motion.button
                  type='button'
                  onClick={handleCloseModal}
                  className='flex-1 bg-sports-border text-white p-2 rounded-lg font-bold hover:bg-opacity-80 transition-colors'
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={loading}
                >
                  Cancel
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}