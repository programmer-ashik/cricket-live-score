import { motion } from "framer-motion";
import { GiTrophy, GiCricketBat } from "react-icons/gi";
import { FaUsers, FaCalendarAlt } from "react-icons/fa";
import { BiSolidCricketBall } from "react-icons/bi";
// Cricket field pattern SVG as background
const CricketFieldPattern = () => (
  <svg
    className='absolute inset-0 w-full h-full opacity-5 pointer-events-none'
    xmlns='http://www.w3.org/2000/svg'
  >
    <defs>
      <pattern
        id='cricketPattern'
        x='0'
        y='0'
        width='60'
        height='60'
        patternUnits='userSpaceOnUse'
      >
        <circle
          cx='30'
          cy='30'
          r='25'
          stroke='white'
          strokeWidth='0.5'
          fill='none'
        />
        <circle
          cx='30'
          cy='30'
          r='10'
          stroke='white'
          strokeWidth='0.5'
          fill='none'
        />
        <line x1='30' y1='5' x2='30' y2='55' stroke='white' strokeWidth='0.5' />
        <line x1='5' y1='30' x2='55' y2='30' stroke='white' strokeWidth='0.5' />
        <line
          x1='15'
          y1='15'
          x2='45'
          y2='45'
          stroke='white'
          strokeWidth='0.5'
        />
        <line
          x1='15'
          y1='45'
          x2='45'
          y2='15'
          stroke='white'
          strokeWidth='0.5'
        />
      </pattern>
    </defs>
    <rect width='100%' height='100%' fill='url(#cricketPattern)' />
  </svg>
);

export const TournamentsCard = ({ tournament, onViewPoints }) => {
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "ongoing":
        return "border-l-4 border-orange-500";
      case "completed":
        return "border-l-4 border-green-500";
      case "live":
        return "border-l-4 border-red-500 animate-pulse";
      default:
        return "border-l-4 border-blue-500";
    }
  };

  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={`
        relative overflow-hidden rounded-xl p-5
        backdrop-blur-sm shadow-xl
        ${getStatusColor(tournament.status)}
      `}
    >
      {/* Cricket Field Pattern Background */}
      <CricketFieldPattern />

      {/* Floating Cricket Elements */}
      <div className='absolute top-5 right-5 opacity-20 animate-float'>
        <GiCricketBat size={80} className='text-white' />
      </div>
      <div className='absolute bottom-5 left-5 opacity-20 animate-float-delayed'>
        <BiSolidCricketBall size={60} className='text-white' />
      </div>

      {/* Content */}
      <div className='relative z-10'>
        <div className='flex justify-between items-start mb-4'>
          <div className='w-12 h-12 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 flex items-center justify-center shadow-lg'>
            <GiTrophy size={24} className='text-white' />
          </div>
          <span className='text-xs font-mono text-gray-400 bg-black/50 px-2 py-1 rounded-full'>
            ID: {tournament._id?.slice(-6)}
          </span>
        </div>

        <h3 className='text-xl font-bold mb-1'>{tournament.name}</h3>
        <div className='flex items-center gap-2 text-gray-400 text-sm mb-4'>
          <FaCalendarAlt size={12} />
          <span>{tournament.season}</span>
        </div>

        <div className='space-y-2 mb-4'>
          <div className='flex justify-between items-center p-2 rounded-lg bg-black/30'>
            <div className='flex items-center gap-2'>
              <FaUsers size={14} className='text-blue-400' />
              <span className='text-gray-300 text-sm'>Teams</span>
            </div>
            <span className='text-white font-bold'>
              {tournament.teams?.length || 0}
            </span>
          </div>
          <div className='flex justify-between items-center p-2 rounded-lg bg-black/30'>
            <div className='flex items-center gap-2'>
              <GiCricketBat size={14} className='text-green-400' />
              <span className='text-gray-300 text-sm'>Matches</span>
            </div>
            <span className='text-white font-bold'>
              {tournament.matches?.length || 0}
            </span>
          </div>
        </div>

        <button
          onClick={() => onViewPoints(tournament._id)}
          className='w-full py-2 rounded-lg bg-gradient-to-r from-sports-accent to-sports-warning text-white font-semibold hover:opacity-90 transition-opacity'
        >
          View Points Table
        </button>
      </div>
    </motion.div>
  );
};
