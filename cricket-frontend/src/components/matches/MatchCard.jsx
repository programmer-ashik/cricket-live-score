import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiCalendar, FiMapPin, FiAward, FiClock } from "react-icons/fi";
import { format } from "date-fns";
export const MatchCard = ({ match }) => {
  const MATCH_STATUS = {
    UPCOMING: "UPCOMING",
    LIVE: "LIVE",
    PAUSED: "PAUSED",
    COMPLETED: "COMPLETED",
  };
let statusConfig={}
  // Get status color and icon
  const getStatusConfig = (status) => {
    switch (status) {
      case MATCH_STATUS.LIVE:
        return {
          color: "bg-red-500/20 text-red-500",
          label: "LIVE",
          pulse: true,
        };
      case MATCH_STATUS.PAUSED:
        return {
          color: "bg-yellow-500/20 text-yellow-500",
          label: "PAUSED",
          pulse: false,
        };
      case MATCH_STATUS.COMPLETED:
        return {
          color: "bg-green-500/20 text-green-500",
          label: "COMPLETED",
          pulse: false,
        };
      default:
        return {
          color: "bg-blue-500/20 text-blue-500",
          label: "UPCOMING",
          pulse: false,
        };
    }
  };
  const formatMatchDate = (dateString) => {
    if (!dateString) return "TBD";
    try {
      return format(new Date(dateString), "dd MMM yyyy, hh:mm a");
    } catch {
      return "TBD";
    }
  };
  return (
    <Link to={`/matches/${match._id}/control`}>
      <motion.div
        whileHover={{ scale: 1.02 }}
        className='glass-card p-5 cursor-pointer hover:border-sports-accent/50 transition-all'
      >
        <div className='flex justify-between items-start mb-3'>
          <div
            className={`px-2 py-1 rounded text-xs font-bold ${statusConfig.color} ${statusConfig.pulse ? "animate-pulse" : ""}`}
          >
            {statusConfig.label}
          </div>
          <div className='text-xs text-gray-400'>
            <FiCalendar className='inline mr-1' size={12} />
            {formatMatchDate(match.date)}
          </div>
        </div>

        {match.tournamentName && (
          <div className='mb-3 pb-2 border-b border-sports-border'>
            <div className='flex items-center gap-1 text-xs text-sports-accent'>
              <FiAward size={12} />
              <span className='truncate'>{match.tournamentName}</span>
            </div>
          </div>
        )}

        <div className='flex justify-between items-center mb-3'>
          <div className='text-center flex-1'>
            <div className='w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-sports-primary to-sports-accent rounded-full flex items-center justify-center text-lg font-bold overflow-hidden'>
              {match.teamA?.logo ? (
                <img
                  src={match.teamA.logo}
                  alt={match.teamA.name}
                  className='w-full h-full rounded-full object-cover'
                />
              ) : (
                match.teamA?.name?.charAt(0) || "A"
              )}
            </div>
            <p className='font-bold text-sm truncate max-w-[100px]'>
              {match.teamA?.name || "Team A"}
            </p>
            {match.score?.runs !== undefined &&
              match.status === MATCH_STATUS.LIVE && (
                <p className='text-xl font-display font-bold mt-1 text-sports-accent'>
                  {match.score.runs}/{match.score.wickets}
                </p>
              )}
          </div>

          <div className='text-gray-500 font-bold px-3 text-lg'>VS</div>

          <div className='text-center flex-1'>
            <div className='w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-sports-primary to-sports-accent rounded-full flex items-center justify-center text-lg font-bold overflow-hidden'>
              {match.teamB?.logo ? (
                <img
                  src={match.teamB.logo}
                  alt={match.teamB.name}
                  className='w-full h-full rounded-full object-cover'
                />
              ) : (
                match.teamB?.name?.charAt(0) || "B"
              )}
            </div>
            <p className='font-bold text-sm truncate max-w-[100px]'>
              {match.teamB?.name || "Team B"}
            </p>
            {match.innings?.target && match.innings.current === 2 && (
              <p className='text-xs text-yellow-500 mt-1'>
                Target: {match.innings.target}
              </p>
            )}
          </div>
        </div>

        <div className='pt-3 border-t border-sports-border'>
          <div className='flex justify-between text-xs text-gray-400'>
            <div className='flex items-center gap-1'>
              <FiClock size={12} />
              <span>{match.totalOvers || 20} overs</span>
            </div>
            <div className='flex items-center gap-1'>
              <FiMapPin size={12} />
              <span className='truncate max-w-[120px]'>
                {match.venue || "Venue TBD"}
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
};
