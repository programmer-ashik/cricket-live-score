import { motion } from "framer-motion";
import { FiEdit2, FiTrash2, FiUser } from "react-icons/fi";
export const PlayerCard = ({ player, onEdit, onDelete }) => (
  <motion.div whileHover={{ y: -5 }} className='glass-card p-6'>
    <div className='flex justify-between items-start mb-4'>
      <div className='w-14 h-14 bg-sports-accent/20 rounded-full flex items-center justify-center'>
        <FiUser size={28} className='text-sports-accent' />
      </div>
      <div className='flex space-x-2'>
        <button
          onClick={() => onEdit(player)}
          className='p-2 rounded-lg hover:bg-sports-border transition-colors'
        >
          <FiEdit2 size={16} />
        </button>
        <button
          onClick={() => onDelete(player._id)}
          className='p-2 rounded-lg hover:bg-sports-danger/20 transition-colors'
        >
          <FiTrash2 size={16} className='text-sports-danger' />
        </button>
      </div>
    </div>
    <h3 className='text-xl font-bold'>{player.name}</h3>
    <p className='text-gray-400 text-sm'>{player.role}</p>
    <div className='mt-4 pt-4 border-t border-sports-border'>
      <div className='flex justify-between text-sm'>
        <span className='text-gray-400'>Batting:</span>
        <span>{player.battingStyle}</span>
      </div>
      <div className='flex justify-between text-sm mt-1'>
        <span className='text-gray-400'>Bowling:</span>
        <span>{player.bowlingStyle}</span>
      </div>
      <div className='flex justify-between text-sm mt-1'>
        <span className='text-gray-400'>Jersey:</span>
        <span>#{player.jerseyNumber}</span>
      </div>
    </div>
  </motion.div>
);
