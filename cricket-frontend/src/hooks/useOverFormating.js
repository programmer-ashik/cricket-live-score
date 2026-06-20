export const formatOver = (overs) => {
  if (!overs && overs !== 0) return "0.0";

  const oversNum = parseFloat(overs);
  if (isNaN(oversNum)) return "0.0";

  const fullOvers = Math.floor(oversNum);
  const balls = Math.round((oversNum - fullOvers) * 10);

  if (balls === 0) {
    return `${fullOvers}.0`;
  }
  return `${fullOvers}.${balls}`;
};

/**
 * Get detailed over description
 */
export const getOverDescription = (overs) => {
  if (!overs && overs !== 0) return "0 balls";

  const oversNum = parseFloat(overs);
  if (isNaN(oversNum)) return "0 balls";

  const fullOvers = Math.floor(oversNum);
  const balls = Math.round((oversNum - fullOvers) * 10);
  const totalBalls = fullOvers * 6 + balls;

  if (fullOvers === 0) {
    return `${balls} ball${balls !== 1 ? "s" : ""}`;
  }
  if (balls === 0) {
    return `${fullOvers} over${fullOvers !== 1 ? "s" : ""}`;
  }
  return `${fullOvers}.${balls} overs (${totalBalls} balls)`;
};
