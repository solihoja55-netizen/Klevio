import * as leaderboardService from '../services/leaderboardService.js';

// req.user есть только у тех, кто вошёл
export async function list(req, res) {
  const { rows, meta } = await leaderboardService.getLeaderboard(req.validQuery, req.user);
  res.json({ data: rows, meta });
}
