import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { socket } from "../../services/socket";

export default function CommentaryOverlay() {
  const [match, setMatch] = useState(null);
  const [commentary, setCommentary] = useState([]);

  useEffect(() => {
    socket.on("match:update", (data) => {
      setMatch(data);

      // Generate commentary from ball data
      if (data?.lastBall) {
        const ball = data.lastBall;
        let comment = `${ball.over}.${ball.ball} - `;

        if (ball.extraType) {
          comment += `${ball.extraType.toUpperCase()}: ${ball.runs} runs`;
        } else if (ball.isWicket) {
          comment += `WICKET! ${ball.runs} runs`;
        } else {
          comment += `${ball.runs} ${ball.runs === 1 ? "run" : "runs"}`;
        }

        setCommentary((prev) => [
          { text: comment, timestamp: new Date() },
          ...prev.slice(0, 9),
        ]);
      }
    });

    socket.on("overlay:event", (event) => {
      if (event.type === "SIX") {
        setCommentary((prev) => [
          { text: "🎯 SIX! MAXIMUM!", timestamp: new Date(), type: "six" },
          ...prev.slice(0, 9),
        ]);
      } else if (event.type === "FOUR") {
        setCommentary((prev) => [
          { text: "🔥 FOUR! Boundary!", timestamp: new Date(), type: "four" },
          ...prev.slice(0, 9),
        ]);
      } else if (event.type === "WICKET") {
        setCommentary((prev) => [
          {
            text: "💀 WICKET! Player out!",
            timestamp: new Date(),
            type: "wicket",
          },
          ...prev.slice(0, 9),
        ]);
      }
    });
  }, []);

  if (!match) return null;

  return (
    <div className='w-screen h-screen bg-gradient-to-br from-slate-900 via-black to-slate-900 p-8 flex flex-col'>
      {/* Header */}
      <div className='mb-8'>
        <h1 className='text-5xl font-black text-white mb-2'>LIVE COMMENTARY</h1>
        <p className='text-xl text-gray-400'>
          {match.teamA?.name || "Team A"} vs {match.teamB?.name || "Team B"}
        </p>
      </div>

      {/* Match Info Bar */}
      <div className='bg-black/50 backdrop-blur-md rounded-lg p-6 mb-8 border-2 border-gray-700 flex justify-between items-center'>
        <div>
          <p className='text-gray-400 text-sm uppercase font-bold mb-1'>
            Current Score
          </p>
          <p className='text-5xl font-black text-white font-mono'>
            {match.score?.runs || 0}
            <span className='text-3xl text-red-400'>
              /{match.score?.wickets || 0}
            </span>
          </p>
        </div>
        <div>
          <p className='text-gray-400 text-sm uppercase font-bold mb-1'>
            Overs
          </p>
          <p className='text-4xl font-black text-cyan-400 font-mono'>
            {match.score?.overs || "0.0"}
          </p>
        </div>
        <div>
          <p className='text-gray-400 text-sm uppercase font-bold mb-1'>
            Striker
          </p>
          <p className='text-2xl font-bold text-white'>
            {match.striker?.name || "N/A"}*
          </p>
        </div>
        <div>
          <p className='text-gray-400 text-sm uppercase font-bold mb-1'>
            Bowler
          </p>
          <p className='text-2xl font-bold text-white'>
            {match.bowler?.name || "N/A"}
          </p>
        </div>
      </div>

      {/* Commentary Feed */}
      <div className='flex-1 overflow-y-auto'>
        <AnimatePresence>
          {commentary.length === 0 ? (
            <p className='text-center text-gray-500 text-xl mt-10'>
              Waiting for ball updates...
            </p>
          ) : (
            commentary.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 50, opacity: 0 }}
                transition={{ duration: 0.4 }}
                className={`mb-4 p-4 rounded-lg border-l-4 ${
                  item.type === "six"
                    ? "bg-yellow-900/30 border-yellow-500 text-yellow-300"
                    : item.type === "four"
                      ? "bg-blue-900/30 border-blue-500 text-blue-300"
                      : item.type === "wicket"
                        ? "bg-red-900/30 border-red-500 text-red-300"
                        : "bg-gray-800/30 border-gray-500 text-gray-300"
                } text-lg font-semibold`}
              >
                {item.text}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className='text-center text-gray-500 text-sm mt-4 border-t border-gray-700 pt-4'>
        Last update: {new Date().toLocaleTimeString()}
      </div>
    </div>
  );
}
