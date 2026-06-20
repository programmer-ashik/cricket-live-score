import { AnimatePresence, motion } from "framer-motion";
import useAnimation from "../hooks/useAnimation";

export default function LiveAnimations() {
  const anim = useAnimation();

  return (
    <div className='w-screen h-screen flex items-center justify-center'>
      <AnimatePresence>
        {anim === "wicket" && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className='text-red-600 text-9xl font-black'
          >
            WICKET!
          </motion.div>
        )}

        {anim === "six" && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className='text-yellow-400 text-9xl font-black'
          >
            SIX!
          </motion.div>
        )}

        {anim === "four" && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className='text-green-400 text-9xl font-black'
          >
            FOUR!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
