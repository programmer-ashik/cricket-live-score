import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { socket } from "../../services/socket";

export default function MomentumOverlay() {
  const [match, setMatch] = useState(null);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    socket.on("match:update", (data) => {
      setMatch(data);
      setAnimate(true);
      setTimeout(() => setAnimate(false), 500);
    });
  }, []);

  if (!match) return null;

  const overs = parseFloat(match.score?.overs || 0);
  const runs = match.score?.runs || 0;
  const runRate = overs > 0 ? (runs / overs).toFixed(2) : "0.00";

  const momentum =
    parseFloat(runRate) > 8
      ? { text: "BATTING DOMINANCE", color: "from-green-600 to-green-800" }
      : parseFloat(runRate) > 6
        ? { text: "BALANCED", color: "from-yellow-600 to-yellow-800" }
        : { text: "BOWLING CONTROL", color: "from-red-600 to-red-800" };

  return (
    <div className='w-screen h-screen flex flex-col justify-start items-center pt-12 bg-transparent'>
      <motion.div
        animate={{ y: animate ? -10 : 0 }}
        transition={{ duration: 0.3 }}
        className={`bg-gradient-to-r ${momentum.color} text-white px-12 py-6 rounded-2xl text-3xl font-black shadow-2xl border-2 border-white/30 mb-6`}
      >
        {momentum.text}
      </motion.div>

      {/* Run Rate Details */}
      <motion.div
        animate={{ y: animate ? -10 : 0 }}
        transition={{ duration: 0.3 }}
        className='bg-black/70 backdrop-blur-md text-white rounded-xl p-8 flex gap-12 border-2 border-gray-600 shadow-xl'
      >
        <div className='text-center'>
          <p className='text-gray-400 text-sm uppercase font-semibold mb-2'>
            Current Run Rate
          </p>
          <p className='text-5xl font-black text-cyan-400 font-mono'>
            {runRate}
          </p>
        </div>

        <div className='border-l border-gray-600 px-8'>
          <p className='text-gray-400 text-sm uppercase font-semibold mb-2'>
            Overs Bowled
          </p>
          <p className='text-5xl font-black text-yellow-400 font-mono'>
            {match.score?.overs || "0.0"}
          </p>
        </div>

        <div className='border-l border-gray-600 px-8'>
          <p className='text-gray-400 text-sm uppercase font-semibold mb-2'>
            Partnership Runs
          </p>
          <p className='text-5xl font-black text-green-400 font-mono'>{runs}</p>
        </div>

        <div className='border-l border-gray-600 px-8'>
          <p className='text-gray-400 text-sm uppercase font-semibold mb-2'>
            Wickets Lost
          </p>
          <p className='text-5xl font-black text-red-400 font-mono'>
            {match.score?.wickets || 0}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
