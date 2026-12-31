import * as achievementService from '../services/achievementService.js';

export async function list(req, res) {
  res.json({ data: await achievementService.listAchievements(req.user._id) });
}

export async function listUnseen(req, res) {
  res.json({ data: await achievementService.listUnseen(req.user) });
}

export async function markSeen(req, res) {
  await achievementService.markSeen(req.user._id, req.body.keys);
  res.status(204).end();
}
