import { dismissalTypes } from "../../constant/constant";

export const TossModal = ({
  match,
  tossData,
  setTossData,
  onSubmit,
  onClose,
  loading,
}) => (
  <div className='fixed inset-0 bg-black/80 flex items-center justify-center z-50'>
    <div className='glass-card w-full max-w-md p-6'>
      <h2 className='text-2xl font-bold mb-4'>Toss & Start Match</h2>

      <div className='space-y-4'>
        <div>
          <label className='block text-sm text-gray-400 mb-1'>
            Toss Winner
          </label>
          <select
            value={tossData.winner}
            onChange={(e) =>
              setTossData({ ...tossData, winner: e.target.value })
            }
            className='w-full bg-sports-border rounded-lg p-2'
          >
            <option value=''>Select Team</option>
            <option value={match?.teamA?._id}>{match?.teamA?.name}</option>
            <option value={match?.teamB?._id}>{match?.teamB?.name}</option>
          </select>
        </div>

        <div>
          <label className='block text-sm text-gray-400 mb-1'>Decision</label>
          <div className='grid grid-cols-2 gap-3'>
            <button
              type='button'
              onClick={() => setTossData({ ...tossData, decision: "bat" })}
              className={`p-3 rounded-lg font-bold transition-colors ${
                tossData.decision === "bat"
                  ? "bg-sports-accent text-white"
                  : "bg-sports-border text-gray-400"
              }`}
            >
              Bat First
            </button>
            <button
              type='button'
              onClick={() => setTossData({ ...tossData, decision: "bowl" })}
              className={`p-3 rounded-lg font-bold transition-colors ${
                tossData.decision === "bowl"
                  ? "bg-sports-accent text-white"
                  : "bg-sports-border text-gray-400"
              }`}
            >
              Bowl First
            </button>
          </div>
        </div>

        <div className='flex gap-3 pt-4'>
          <button
            onClick={onSubmit}
            className='btn-primary flex-1'
            disabled={loading}
          >
            {loading ? "Processing..." : "Start Match"}
          </button>
          <button
            onClick={onClose}
            className='flex-1 bg-sports-border text-white p-2 rounded-lg font-bold'
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
);

export const ExtraModal = ({
  extraData,
  setExtraData,
  onSubmit,
  onClose,
  loading,
}) => (
  <div className='fixed inset-0 bg-black/80 flex items-center justify-center z-50'>
    <div className='glass-card w-full max-w-md p-6'>
      <h2 className='text-2xl font-bold mb-4'>
        {extraData.type === "wide"
          ? "Wide Ball"
          : extraData.type === "noball"
            ? "No Ball"
            : extraData.type === "bye"
              ? "Bye"
              : "Leg Bye"}
      </h2>

      <div className='space-y-4'>
        <div>
          <label className='block text-sm text-gray-400 mb-1'>
            Additional Runs
          </label>
          <div className='grid grid-cols-5 gap-2'>
            {[0, 1, 2, 3, 4].map((run) => (
              <button
                key={run}
                type='button'
                onClick={() => setExtraData({ ...extraData, extraRuns: run })}
                className={`p-3 rounded-lg font-bold text-lg transition-colors ${
                  extraData.extraRuns === run
                    ? "bg-sports-accent text-white"
                    : "bg-sports-border text-gray-400"
                }`}
              >
                +{run}
              </button>
            ))}
          </div>
          <p className='text-xs text-gray-400 mt-2'>
            {extraData.type === "wide" || extraData.type === "noball"
              ? `Total runs: ${1 + extraData.extraRuns} (${1} for extra + ${extraData.extraRuns} additional)`
              : `Total runs: ${extraData.extraRuns}`}
          </p>
        </div>

        <div className='flex gap-3 pt-4'>
          <button
            onClick={onSubmit}
            className='btn-primary flex-1'
            disabled={loading}
          >
            {loading ? "Adding..." : "Add Extra"}
          </button>
          <button
            onClick={onClose}
            className='flex-1 bg-sports-border text-white p-2 rounded-lg font-bold'
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
);

export const WicketModal = ({
  wicketData,
  setWicketData,
  bowlingTeamPlayers,
  battingTeamPlayers,
  onSubmit,
  onClose,
  loading,
}) => (
  <div className='fixed inset-0 bg-black/80 flex items-center justify-center z-50'>
    <div className='glass-card w-full max-w-md p-6'>
      <h2 className='text-2xl font-bold mb-4'>Record Wicket</h2>

      <div className='space-y-4'>
        <div>
          <label className='block text-sm text-gray-400 mb-1'>
            Dismissal Type
          </label>
          <select
            value={wicketData.dismissalType}
            onChange={(e) =>
              setWicketData({ ...wicketData, dismissalType: e.target.value })
            }
            className='w-full bg-sports-border rounded-lg p-2'
          >
            {dismissalTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className='block text-sm text-gray-400 mb-1'>
            Wicket Player (Optional)
          </label>
          <select
            value={wicketData.wicketPlayerId}
            onChange={(e) =>
              setWicketData({ ...wicketData, wicketPlayerId: e.target.value })
            }
            className='w-full bg-sports-border rounded-lg p-2'
          >
            <option value=''>Current Striker (Default)</option>
            {battingTeamPlayers?.map((player) => (
              <option key={player._id} value={player._id}>
                {player.name}
              </option>
            ))}
          </select>
        </div>

        {(wicketData.dismissalType === "Run Out" ||
          wicketData.dismissalType === "Caught") && (
          <div>
            <label className='block text-sm text-gray-400 mb-1'>
              Fielder (Optional)
            </label>
            <select
              value={wicketData.fielderId}
              onChange={(e) =>
                setWicketData({ ...wicketData, fielderId: e.target.value })
              }
              className='w-full bg-sports-border rounded-lg p-2'
            >
              <option value=''>Select Fielder</option>
              {bowlingTeamPlayers?.map((player) => (
                <option key={player._id} value={player._id}>
                  {player.name} ({player.role})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className='flex gap-3 pt-4'>
          <button
            onClick={onSubmit}
            className='btn-primary flex-1'
            disabled={loading}
          >
            {loading ? "Processing..." : "Confirm Wicket"}
          </button>
          <button
            onClick={onClose}
            className='flex-1 bg-sports-border text-white p-2 rounded-lg font-bold'
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
);
