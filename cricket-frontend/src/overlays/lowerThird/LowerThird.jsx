import { useEffect, useState } from "react";
import { socket } from "../../services/socket";

export default function LowerThird() {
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

  return (
    <div className='w-screen h-screen bg-transparent flex items-end p-6'>
      <div
        className={`w-full transition-all duration-300 ${
          animate ? "translate-y-0" : "translate-y-0"
        }`}
      >
        {/* Lower Third Background */}
        <div className='flex items-center gap-8 bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 rounded-lg px-8 py-6 border-t-4 border-blue-500 shadow-2xl'>
          {/* Striker Info */}
          <div className='flex-1 border-r border-gray-600 pr-8'>
            <div className='text-gray-400 text-sm uppercase tracking-widest font-bold mb-2'>
              Striker (*)
            </div>
            <p className='text-white text-4xl font-black mb-1'>
              {match.striker?.name || "N/A"}
            </p>
            <div className='flex gap-6 text-white'>
              <div>
                <p className='text-gray-400 text-xs uppercase'>Runs</p>
                <p className='text-2xl font-bold text-green-400'>
                  {match.striker?.runs || 0}
                </p>
              </div>
              <div>
                <p className='text-gray-400 text-xs uppercase'>Balls</p>
                <p className='text-2xl font-bold text-yellow-400'>
                  {match.striker?.balls || 0}
                </p>
              </div>
              <div>
                <p className='text-gray-400 text-xs uppercase'>4s/6s</p>
                <p className='text-2xl font-bold text-orange-400'>
                  {match.striker?.fours || 0}/{match.striker?.sixes || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Score & Over */}
          <div className='flex-none text-center'>
            <p className='text-gray-400 text-xs uppercase mb-2 font-bold tracking-widest'>
              Current Score
            </p>
            <p className='text-white text-5xl font-black font-mono mb-2'>
              {match.score?.runs || 0}
              <span className='text-red-400'>/{match.score?.wickets || 0}</span>
            </p>
            <p className='text-gray-300 text-lg font-semibold'>
              Overs:{" "}
              <span className='text-cyan-400 font-mono'>
                {match.score?.overs}
              </span>
            </p>
          </div>

          {/* Bowler Info */}
          <div className='flex-1 border-l border-gray-600 pl-8'>
            <div className='text-gray-400 text-sm uppercase tracking-widest font-bold mb-2'>
              Current Bowler
            </div>
            <p className='text-white text-4xl font-black mb-1'>
              {match.bowler?.name || "N/A"}
            </p>
            <div className='flex gap-6 text-white'>
              <div>
                <p className='text-gray-400 text-xs uppercase'>Overs</p>
                <p className='text-2xl font-bold text-purple-400'>
                  {match.bowler?.overs || "0.0"}
                </p>
              </div>
              <div>
                <p className='text-gray-400 text-xs uppercase'>Runs</p>
                <p className='text-2xl font-bold text-pink-400'>
                  {match.bowler?.runs || 0}
                </p>
              </div>
              <div>
                <p className='text-gray-400 text-xs uppercase'>Wickets</p>
                <p className='text-2xl font-bold text-red-400'>
                  {match.bowler?.wickets || 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
