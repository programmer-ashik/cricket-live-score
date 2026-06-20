export const RecentBalls = ({ balls }) => {
  const getBallStyle = (ball) => {
    if (ball === "3") return "bg-purple-700 text-white";
    if (ball === "4") return "bg-green-600 text-white";
    if (ball === "6") return "bg-yellow-600 text-black";
    if (ball?.toString().includes("W")) return "bg-red-600 text-white";
    if (ball?.toString().includes("WD") || ball?.toString().includes("NB"))
      return "bg-yellow-600 text-white";
    return "bg-sports-border";
  };

  return (
    <div className='glass-card p-6'>
      <h3 className='font-bold mb-4'>Recent Balls</h3>
      <div className='flex flex-wrap gap-2'>
        {balls && balls.length > 0 ? (
          balls.map((ball, idx) => (
            <div
              key={idx}
              className={`w-auto h-10 px-2 rounded-lg flex items-center justify-center font-bold text-sm ${getBallStyle(ball)}`}
            >
              {ball}
            </div>
          ))
        ) : (
          <p className='text-gray-400 text-sm'>No balls recorded yet</p>
        )}
      </div>
    </div>
  );
};
