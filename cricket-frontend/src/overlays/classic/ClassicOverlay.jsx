import { useEffect, useState } from "react";
import { socket } from "../../services/socket";

export default function ClassicOverlay() {
  const [match, setMatch] = useState(null);

  useEffect(() => {
    socket.emit("overlay:join");

    socket.on("match:update", (data) => {
      setMatch(data);
    });
  }, []);

  if (!match) return null;

  return (
    <div className='w-screen h-screen bg-transparent flex items-end p-10'>
      <div className='w-full bg-black/80 text-white rounded-2xl p-6 flex justify-between items-center'>
        {/* TEAM + SCORE */}
        <div>
          <h1 className='text-5xl font-bold'>
            {match.score.runs}/{match.score.wickets}
          </h1>

          <p className='text-xl'>Overs: {match.score.overs}</p>
        </div>

        {/* STRIKER */}
        <div>
          <p className='text-xl font-bold'>{match.striker?.name}*</p>

          <p>
            {match.striker?.runs} ({match.striker?.balls})
          </p>
        </div>

        {/* BOWLER */}
        <div>
          <p className='text-xl font-bold'>{match.bowler?.name}</p>

          <p>
            {match.bowler?.overs} - {match.bowler?.runs} -{" "}
            {match.bowler?.wickets}
          </p>
        </div>
      </div>
    </div>
  );
}
