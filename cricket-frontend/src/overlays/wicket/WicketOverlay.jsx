import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { socket } from "../../services/socket";

export default function WicketOverlay() {
  const [wicket, setWicket] = useState(null);

  useEffect(() => {
    socket.on("overlay:event", (event) => {
      if (event.type === "WICKET") {
        setWicket(event);
        setTimeout(() => setWicket(null), 3000);
      }
    });

    socket.on("match:update", (data) => {
      if (data?.liveState?.event === "WICKET") {
        setWicket({ type: "WICKET", message: data.liveState.message });
        setTimeout(() => setWicket(null), 3000);
      }
    });
  }, []);

  return (
    <div className='w-screen h-screen flex justify-center items-center bg-transparent overflow-hidden'>
      <AnimatePresence>
        {wicket && (
          <motion.div
            initial={{ scale: 0, rotate: -10, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0, rotate: 10, opacity: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 15 }}
            className='text-center'
          >
            {/* Main Wicket Text */}
            <motion.div
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 0.6, repeat: Infinity }}
              className='text-9xl font-black text-red-600 drop-shadow-2xl mb-4'
            >
              WICKET!
            </motion.div>

            {/* Celebration Text */}
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 0.5 }}
              className='text-4xl font-bold text-white drop-shadow-xl bg-red-600/80 px-12 py-4 rounded-xl'
            >
              OUT!
            </motion.div>

            {/* Additional Message */}
            {wicket.message && (
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className='text-2xl text-yellow-300 font-semibold mt-4 drop-shadow-lg'
              >
                {wicket.message}
              </motion.p>
            )}

            {/* Confetti-like effect circles */}
            <div className='absolute inset-0 pointer-events-none'>
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ y: 400, opacity: 0 }}
                  transition={{ duration: 2, delay: i * 0.1 }}
                  className='absolute w-4 h-4 bg-red-600 rounded-full'
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: "50%",
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
