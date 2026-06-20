import rules from "./role.service.js";

class CricketEngine {
  addBall(match, payload) {
    const {
      runs = 0,
      isWicket = false,
      extraType = null,
      striker,
      nonStriker,
      bowler,
    } = payload;

    // ======================
    // OVER CALCULATION
    // ======================
    let lastBall = match.balls.at(-1);

    let over = lastBall ? lastBall.over : 0;
    let ball = lastBall ? lastBall.ball + 1 : 1;

    if (ball > 6) {
      over++;
      ball = 1;

      // 🔁 swap strike at end of over
      [match.striker, match.nonStriker] = [match.nonStriker, match.striker];
    }

    // ======================
    // BALL RECORD
    // ======================
    const ballData = {
      over,
      ball,
      runs,
      isWicket,
      extraType,
      striker: match.striker,
      bowler: match.bowler,
      timestamp: new Date(),
    };

    match.balls.push(ballData);
    match.currentOver.push(ballData);

    // ======================
    // SCORE UPDATE
    // ======================
    match.score.runs += runs;

    if (isWicket) {
      match.score.wickets += 1;
    }

    // ======================
    // STRIKE ROTATION (RUNS)
    // ======================
    if (runs % 2 !== 0 && ball !== 6) {
      [match.striker, match.nonStriker] = [match.nonStriker, match.striker];
    }

    // ======================
    // RESET OVER
    // ======================
    if (ball === 1) {
      match.currentOver = [];
    }

    // ======================
    // UPDATE OVERS
    // ======================
    match.score.overs = `${over}.${ball}`;

    return match;
  }
}

export default new CricketEngine();
