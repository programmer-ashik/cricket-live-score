import { useEffect, useState } from "react";
import { socket } from "../../services/socket";

export default function OBSScoreboard() {
  const [match, setMatch] = useState(null);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    socket.on("match:update", (data) => {
      setMatch(data);
      setAnimate(true);
      setTimeout(() => setAnimate(false), 500);
    });
  }, []);

  if (!match) {
    return (
      <div className='w-screen h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center'>
        <p className='text-white text-4xl font-bold'>
          Waiting for match data...
        </p>
      </div>
    );
  }

  const overs = match.score?.overs || "0.0";
  const [overNum, ballNum] = overs.split(".");
  const runRate =
    parseFloat(overNum) > 0
      ? (match.score?.runs / parseFloat(overNum)).toFixed(2)
      : "0.00";

  return (
    <div className='w-screen h-screen bg-gradient-to-br from-slate-900 via-black to-slate-900 flex items-end p-6'>
      <div
        className={`w-full bg-black/70 backdrop-blur-md text-white rounded-2xl p-8 flex justify-between items-center border-2 border-gray-700 shadow-2xl transition-all duration-300 ${
          animate ? "scale-105" : "scale-100"
        }`}
      >
        {/* Team & Score Section */}
        <div className='flex-1'>
          <div className='text-sm text-gray-400 font-semibold uppercase tracking-widest'>
            {match.teamA?.name || "Team A"} vs {match.teamB?.name || "Team B"}
          </div>
          <h1 className='text-7xl font-black text-white mt-2 font-mono'>
            {match.score?.runs || 0}
            <span className='text-5xl text-red-400'>
              /{match.score?.wickets || 0}
            </span>
          </h1>
          <p className='text-xl text-gray-300 mt-1 font-semibold'>
            Overs: <span className='text-yellow-400 font-mono'>{overs}</span>
          </p>
        </div>

        {/* Batsmen Section */}
        <div className='flex-1 px-8 border-l-2 border-r-2 border-gray-600'>
          <p className='text-gray-400 text-xs uppercase mb-2 font-semibold'>
            On Crease
          </p>
          <div className='space-y-3'>
            <div className='bg-blue-900/40 rounded-lg p-3 border-l-4 border-blue-500'>
              <p className='text-white font-bold'>
                {match.striker?.name || "N/A"}*
              </p>
              <p className='text-sm text-gray-300'>Striker</p>
            </div>
            <div className='bg-gray-800/40 rounded-lg p-3 border-l-4 border-gray-500'>
              <p className='text-white font-bold'>
                {match.nonStriker?.name || "N/A"}
              </p>
              <p className='text-sm text-gray-300'>Non-Striker</p>
            </div>
          </div>
        </div>

        {/* Bowler & Extras Section */}
        <div className='flex-1 text-right'>
          <div className='mb-4'>
            <p className='text-gray-400 text-xs uppercase mb-2 font-semibold'>
              Current Bowler
            </p>
            <p className='text-2xl font-bold text-white'>
              {match.bowler?.name || "N/A"}
            </p>
          </div>
          <div className='space-y-1 text-sm'>
            <p className='text-gray-300'>
              Run Rate:{" "}
              <span className='text-green-400 font-mono'>{runRate}</span>
            </p>
            <p className='text-gray-300'>
              Extras:{" "}
              <span className='text-orange-400 font-mono'>
                W:{match.score?.extras?.wides || 0} NB:
                {match.score?.extras?.noBalls || 0}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
