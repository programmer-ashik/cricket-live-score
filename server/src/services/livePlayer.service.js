class LivePlayerService {
  setStriker(match, playerId) {
    match.striker = playerId;
  }

  setNonStriker(match, playerId) {
    match.nonStriker = playerId;
  }

  setBowler(match, playerId) {
    match.bowler = playerId;
  }

  swapStrike(match) {
    [match.striker, match.nonStriker] = [match.nonStriker, match.striker];
  }
}

export default new LivePlayerService();
