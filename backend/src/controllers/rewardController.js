import * as rewardService from '../services/rewardService.js';

export async function getDaily(req, res) {
  res.json({ data: await rewardService.getDailyReward(req.user._id) });
}

export async function claimDaily(req, res) {
  res.json({ data: await rewardService.claimDailyReward(req.user._id) });
}
