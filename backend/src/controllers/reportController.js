import { getAdminLeaderboard } from '../services/adminLeaderboardService.js';
import { getReport } from '../services/reportService.js';

export async function getOne(req, res) {
  const { rows, meta } = await getReport(req.params.name);
  res.json({ data: rows, meta });
}

export async function getLeaderboard(req, res) {
  res.json({ data: await getAdminLeaderboard(req.validQuery.period) });
}
