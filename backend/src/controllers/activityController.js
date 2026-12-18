import { recordSignal } from '../services/activityService.js';

export async function signal(req, res) {
  await recordSignal(req.user._id);
  res.status(204).end();
}
