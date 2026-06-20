import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiTrendingUp, FiTrendingDown } from "react-icons/fi";

export const PointsTable = ({ data, onClose, title = "Points Table" }) => {
  if (!data || data.length === 0) return null;

  // Sort by points (highest first), then by NRR
  const sortedData = [...data].sort((a, b) => {
    if (a.points !== b.points) return b.points - a.points;
    return b.nrr - a.nrr;
  });

  // Get rank badge color
  const getRankBadge = (index) => {
    if (index === 0) return "🥇 bg-yellow-500/20 text-yellow-500";
    if (index === 1) return "🥈 bg-gray-400/20 text-gray-400";
    if (index === 2) return "🥉 bg-orange-500/20 text-orange-500";
    return `bg-gray-600/20 text-gray-400`;
  };

  // Animation variants
  const modalVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 25,
        duration: 0.3,
      },
    },
    exit: {
      opacity: 0,
      scale: 0.9,
      y: 20,
      transition: { duration: 0.2 },
    },
  };

  const tableVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const rowVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.3 },
    },
  };

  return (
    <AnimatePresence>
      <div className='fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm'>
        <motion.div
          variants={modalVariants}
          initial='hidden'
          animate='visible'
          exit='exit'
          className='glass-card w-full max-w-5xl mx-4 p-6 max-h-[85vh] overflow-y-auto'
        >
          {/* Header */}
          <div className='flex justify-between items-center mb-6 sticky top-0 bg-sports-primary/95 backdrop-blur-sm -mt-2 pt-2 pb-4 border-b border-sports-border'>
            <div className='flex items-center gap-3'>
              <div className='w-10 h-10 rounded-full bg-gradient-to-br from-sports-warning to-sports-accent flex items-center justify-center'>
                {/* <Tro size={20} className='text-white' /> */}
              </div>
              <div>
                <h2 className='text-2xl font-bold'>{title}</h2>
                <p className='text-xs text-gray-400 mt-0.5'>
                  {sortedData.length} Teams • Updated Just Now
                </p>
              </div>
            </div>
            <motion.button
              onClick={onClose}
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              className='w-8 h-8 rounded-full bg-sports-border hover:bg-sports-accent/20 flex items-center justify-center transition-all duration-200'
            >
              <FiX size={18} className='text-gray-400 hover:text-white' />
            </motion.button>
          </div>

          {/* Table */}
          <div className='overflow-x-auto'>
            <motion.table
              className='w-full'
              variants={tableVariants}
              initial='hidden'
              animate='visible'
            >
              <thead>
                <tr className='border-b-2 border-sports-accent/30'>
                  <th className='p-3 text-left text-sm font-semibold text-gray-400 w-12'>
                    #
                  </th>
                  <th className='p-3 text-left text-sm font-semibold text-gray-400'>
                    Team
                  </th>
                  <th className='p-3 text-center text-sm font-semibold text-gray-400 w-16'>
                    P
                  </th>
                  <th className='p-3 text-center text-sm font-semibold text-gray-400 w-16'>
                    W
                  </th>
                  <th className='p-3 text-center text-sm font-semibold text-gray-400 w-16'>
                    L
                  </th>
                  <th className='p-3 text-center text-sm font-semibold text-gray-400 w-16'>
                    NR
                  </th>
                  <th className='p-3 text-center text-sm font-semibold text-gray-400 w-20'>
                    Pts
                  </th>
                  <th className='p-3 text-center text-sm font-semibold text-gray-400 w-24'>
                    NRR
                  </th>
                  <th className='p-3 text-center text-sm font-semibold text-gray-400 w-24'>
                    Form
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedData.map((team, idx) => (
                  <motion.tr
                    key={team.teamId || idx}
                    variants={rowVariants}
                    className='border-b border-sports-border/50 hover:bg-sports-accent/5 transition-colors duration-150 group'
                  >
                    {/* Rank */}
                    <td className='p-3'>
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${getRankBadge(idx)}`}
                      >
                        {idx + 1}
                      </div>
                    </td>

                    {/* Team Name */}
                    <td className='p-3'>
                      <div className='flex items-center gap-3'>
                        {team.logo ? (
                          <img
                            src={team.logo}
                            alt={team.teamName}
                            className='w-8 h-8 rounded-full object-cover'
                          />
                        ) : (
                          <div className='w-8 h-8 rounded-full bg-gradient-to-br from-sports-primary to-sports-accent flex items-center justify-center text-xs font-bold'>
                            {team.teamName?.charAt(0) || "T"}
                          </div>
                        )}
                        <span className='font-medium group-hover:text-sports-accent transition-colors'>
                          {team.teamName}
                        </span>
                      </div>
                    </td>

                    {/* Stats */}
                    <td className='p-3 text-center'>{team.played || 0}</td>
                    <td className='p-3 text-center text-green-400 font-medium'>
                      {team.won || 0}
                    </td>
                    <td className='p-3 text-center text-red-400'>
                      {team.lost || 0}
                    </td>
                    <td className='p-3 text-center text-gray-400'>
                      {team.nr || 0}
                    </td>

                    {/* Points */}
                    <td className='p-3 text-center font-bold text-sports-accent text-lg'>
                      {team.points || 0}
                    </td>

                    {/* NRR */}
                    <td className='p-3 text-center'>
                      <div className='flex items-center justify-center gap-1'>
                        {team.nrr > 0 ? (
                          <FiTrendingUp size={12} className='text-green-400' />
                        ) : team.nrr < 0 ? (
                          <FiTrendingDown size={12} className='text-red-400' />
                        ) : null}
                        <span
                          className={
                            team.nrr > 0
                              ? "text-green-400"
                              : team.nrr < 0
                                ? "text-red-400"
                                : "text-gray-400"
                          }
                        >
                          {team.nrr?.toFixed(2) || "0.00"}
                        </span>
                      </div>
                    </td>

                    {/* Recent Form */}
                    <td className='p-3'>
                      <div className='flex justify-center gap-1'>
                        {team.recentForm?.map((result, i) => (
                          <motion.span
                            key={i}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: i * 0.1 }}
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                              result === "W"
                                ? "bg-green-500/20 text-green-400"
                                : result === "L"
                                  ? "bg-red-500/20 text-red-400"
                                  : "bg-gray-500/20 text-gray-400"
                            }`}
                          >
                            {result}
                          </motion.span>
                        ))}
                        {(!team.recentForm || team.recentForm.length === 0) && (
                          <span className='text-gray-500 text-xs'>-</span>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </motion.table>
          </div>

          {/* Footer Info */}
          <div className='mt-6 pt-4 border-t border-sports-border flex justify-between items-center text-xs text-gray-500'>
            <div className='flex items-center gap-4'>
              <div className='flex items-center gap-2'>
                <div className='w-3 h-3 rounded-full bg-green-500'></div>
                <span>Win</span>
              </div>
              <div className='flex items-center gap-2'>
                <div className='w-3 h-3 rounded-full bg-red-500'></div>
                <span>Loss</span>
              </div>
              <div className='flex items-center gap-2'>
                <div className='w-3 h-3 rounded-full bg-gray-500'></div>
                <span>No Result</span>
              </div>
            </div>
            <div>
              P: Played | W: Won | L: Lost | NR: No Result | NRR: Net Run Rate
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
