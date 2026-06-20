import { useEffect, useState } from "react";
import { socket } from "../../services/socket";

export default function PointsOverlay() {
  const [teams, setTeams] = useState([]);

  useEffect(() => {
    socket.on("tournament:update", (data) => {
      setTeams(data.teams);
    });
  }, []);

  return (
    <div className='w-screen h-screen bg-transparent flex justify-center items-center'>
      <div className='bg-black/80 text-white p-8 rounded-2xl w-[80%]'>
        <h1 className='text-4xl font-bold mb-6'>Points Table</h1>

        <table className='w-full'>
          <thead>
            <tr>
              <th>Team</th>
              <th>Pts</th>
              <th>NRR</th>
            </tr>
          </thead>

          <tbody>
            {teams.map((t, i) => (
              <tr key={i}>
                <td>{t.name}</td>
                <td>{t.points}</td>
                <td>{t.nrr}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
