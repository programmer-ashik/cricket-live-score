export const BattingBolling = ({ match, battingTeam, bowlingTeam }) => {
  const battingStats = match?.battingStats || [];
  const bowlingStats = match?.bowlingStats || [];

  // ✅ সব প্লেয়ার এক জায়গায় (squad থেকেই)
  const allPlayers = [
    ...(match?.squad?.teamA || []),
    ...(match?.squad?.teamB || []),
  ];
  const getPlayerName = (playerId) => {
    if (!playerId) return "Unknown";
    if (typeof playerId === "object" && playerId.name) {
      return playerId.name;
    }
    const player = allPlayers.find(
      (p) => p._id?.toString() === playerId?.toString(),
    );
    return player?.name || "Unknown";
  };
  const sortedBatsmen = [...battingStats]
    .sort((a, b) => b.runs - a.runs)
    .map((batsman) => ({
      ...batsman,
      playerName: getPlayerName(batsman.player),
    }));
  const sortedBowlers = [...bowlingStats]
    .sort((a, b) => b.wickets - a.wickets)
    .map((bowler) => ({
      ...bowler,
      playerName: getPlayerName(bowler.player),
    }));

  return (
    <div className='space-y-6'>
      {/* Batting Scorecard */}
      <div className='glass-card p-4'>
        <h3 className='font-bold text-lg mb-3 text-sports-accent'>
          📊 Batting Scorecard - {battingTeam?.name}
        </h3>
        <div className='overflow-x-auto'>
          <table className='w-full text-sm'>
            <thead className='border-b border-sports-border'>
              <tr className='text-left text-gray-400'>
                <th className='p-2'>Batter</th>
                <th className='p-2 text-center'>R</th>
                <th className='p-2 text-center'>B</th>
                <th className='p-2 text-center'>4s</th>
                <th className='p-2 text-center'>6s</th>
                <th className='p-2 text-center'>SR</th>
                <th className='p-2 text-center'>Dismissal</th>
              </tr>
            </thead>
            <tbody>
              {sortedBatsmen.map((batsman, idx) => (
                <tr
                  key={batsman.player?._id || idx}
                  className={`border-b border-sports-border/50 ${
                    batsman.isOnStrike ? "bg-yellow-500/10" : ""
                  }`}
                >
                  <td className='p-2 font-medium'>
                    {/* ✅ squad থেকে পাওয়া নাম ব্যবহার করুন */}
                    {batsman.playerName}
                    {batsman.isOnStrike && !batsman.isOut && (
                      <span className='ml-2 text-xs text-yellow-500'>*</span>
                    )}
                    {batsman.isOut && (
                      <span className='ml-2 text-xs text-red-500'>†</span>
                    )}
                  </td>
                  <td className='p-2 text-center font-bold text-yellow-500'>
                    {batsman.runs}
                    {batsman.isOnStrike && !batsman.isOut && "*"}
                  </td>
                  <td className='p-2 text-center'>{batsman.balls}</td>
                  <td className='p-2 text-center'>{batsman.fours}</td>
                  <td className='p-2 text-center'>{batsman.sixes}</td>
                  <td className='p-2 text-center'>
                    {batsman.strikeRate?.toFixed(2)}
                  </td>
                  <td className='p-2 text-center text-xs text-gray-400'>
                    {batsman.isOut ? batsman.dismissalType || "Out" : "-"}
                  </td>
                </tr>
              ))}
              {sortedBatsmen.length === 0 && (
                <tr>
                  <td colSpan='7' className='p-4 text-center text-gray-400'>
                    No batting data yet
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot className='border-t border-sports-border'>
              <tr className='font-bold'>
                <td className='p-2'>Extras</td>
                <td className='p-2 text-center' colSpan='6'>
                  {(match?.score?.extras?.wides || 0) +
                    (match?.score?.extras?.noBalls || 0) +
                    (match?.score?.extras?.byes || 0) +
                    (match?.score?.extras?.legByes || 0)}
                </td>
              </tr>
              <tr className='font-bold'>
                <td className='p-2'>Total</td>
                <td className='p-2 text-center text-yellow-500' colSpan='6'>
                  {match?.score?.runs}/{match?.score?.wickets} (
                  {match?.score?.overs} overs)
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Bowling Scorecard */}
      <div className='glass-card p-4'>
        <h3 className='font-bold text-lg mb-3 text-sports-accent'>
          🎯 Bowling Scorecard - {bowlingTeam?.name}
        </h3>
        <div className='overflow-x-auto'>
          <table className='w-full text-sm'>
            <thead className='border-b border-sports-border'>
              <tr className='text-left text-gray-400'>
                <th className='p-2'>Bowler</th>
                <th className='p-2 text-center'>O</th>
                <th className='p-2 text-center'>M</th>
                <th className='p-2 text-center'>R</th>
                <th className='p-2 text-center'>W</th>
                <th className='p-2 text-center'>Econ</th>
                <th className='p-2 text-center'>Dots</th>
              </tr>
            </thead>
            <tbody>
              {sortedBowlers.map((bowler, idx) => (
                <tr
                  key={bowler.player?._id || idx}
                  className='border-b border-sports-border/50'
                >
                  <td className='p-2 font-medium'>
                    {/* ✅ squad থেকে পাওয়া নাম ব্যবহার করুন */}
                    {bowler.playerName}
                    {bowler.player?._id?.toString() ===
                      match?.bowler?._id?.toString() && (
                      <span className='ml-2 text-xs text-blue-400'>*</span>
                    )}
                  </td>
                  <td className='p-2 text-center'>
                    {bowler.overs?.toFixed(1) || 0}
                  </td>
                  <td className='p-2 text-center'>{bowler.maidens || 0}</td>
                  <td className='p-2 text-center'>{bowler.runsGiven || 0}</td>
                  <td className='p-2 text-center font-bold text-green-500'>
                    {bowler.wickets || 0}
                  </td>
                  <td className='p-2 text-center'>
                    {bowler.economy?.toFixed(2) || 0}
                  </td>
                  <td className='p-2 text-center'>{bowler.dots || 0}</td>
                </tr>
              ))}
              {sortedBowlers.length === 0 && (
                <tr>
                  <td colSpan='7' className='p-4 text-center text-gray-400'>
                    No bowling data yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
