import { motion } from "framer-motion";
import { FiSkipForward, FiRotateCcw } from "react-icons/fi";
import { scoreButtons, extraTypes } from "../../constant/constant";
export const ScoringControls = ({
  isLive,
  actionLoading,
  onAddBall,
  onExtraClick,
  onWicket,
  onUndo,
}) => {
  return (
    <div className='glass-card p-6 lg:col-span-2'>
      <h3 className='font-bold mb-4'>Scoring Controls</h3>

      {/* Runs Buttons */}
      <div className='grid grid-cols-3 sm:grid-cols-6 gap-3 mb-4'>
        {scoreButtons.map((btn) => (
          <motion.button
            key={btn.value}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onAddBall(btn.value, btn.isBoundary)}
            disabled={actionLoading || !isLive}
            className={`p-4 rounded-xl font-bold text-xl transition-all ${
              btn.color === "success"
                ? "bg-green-600/20 text-green-500 hover:bg-green-600/30"
                : btn.color === "warning"
                  ? "bg-yellow-600/20 text-yellow-500 hover:bg-yellow-600/30"
                  : "bg-sports-border/50 text-white hover:bg-sports-border"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {btn.label}
          </motion.button>
        ))}
      </div>

      {/* Extra Buttons */}
      <div className='grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4'>
        {extraTypes.map((type) => (
          <button
            key={type.value}
            onClick={() => onExtraClick(type.value, type.baseRuns)}
            disabled={actionLoading || !isLive}
            className={`p-3 rounded-xl bg-${type.color}-600/20 text-${type.color}-500 font-bold uppercase hover:bg-${type.color}-600/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {type.label}
            <span className='text-xs ml-1'>+0-4</span>
          </button>
        ))}
      </div>

      {/* Action Buttons */}
      <div className='flex gap-3'>
        <button
          onClick={onWicket}
          disabled={actionLoading || !isLive}
          className='flex-1 bg-red-600 text-white p-3 rounded-xl font-bold hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
        >
          <FiSkipForward className='inline mr-2' />
          WICKET
        </button>
        <button
          onClick={onUndo}
          disabled={actionLoading}
          className='flex-1 bg-sports-border text-white p-3 rounded-xl font-bold hover:bg-sports-border/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
        >
          <FiRotateCcw className='inline mr-2' />
          UNDO
        </button>
      </div>
    </div>
  );
};
