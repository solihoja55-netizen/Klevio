import { getOverview } from '../services/overviewService.js';
import * as statsService from '../services/statsService.js';

export async function getAdminStats(req, res) {
  res.json({ data: await getOverview(req.validQuery) });
}

export async function getMyStats(req, res) {
  res.json({ data: await statsService.getUserStats(req.user) });
}
