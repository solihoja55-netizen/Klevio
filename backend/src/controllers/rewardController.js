import * as puzzleService from '../services/puzzleService.js';
import { getExampleQuests } from '../services/questService.js';
import * as rewardService from '../services/rewardService.js';
import * as trainerService from '../services/trainerService.js';
import * as streakService from '../services/streakService.js';
import { getMyTasks as getTasks } from '../services/taskService.js';

export async function getDaily(req, res) {
  res.json({ data: await rewardService.getDailyReward(req.user._id) });
}

export async function claimDaily(req, res) {
  res.json({ data: await rewardService.claimDailyReward(req.user._id) });
}

export async function getPuzzle(req, res) {
  res.json({ data: await puzzleService.getDailyPuzzle(req.user._id) });
}

export async function answerPuzzle(req, res) {
  res.json({ data: await puzzleService.answerPuzzle(req.user._id, req.body) });
}

export function listPuzzles(req, res) {
  res.json({ data: puzzleService.listTrainingPuzzles() });
}

export function listExampleQuests(req, res) {
  res.json({ data: getExampleQuests() });
}

export async function getMyTasks(req, res) {
  res.json({ data: await getTasks(req.user._id, req.validQuery.tz) });
}

export async function getMyStreak(req, res) {
  res.json({ data: await streakService.getStreak(req.user._id, req.validQuery.tz) });
}

export async function buyStreakFreeze(req, res) {
  const { requestId } = req.body;
  res.json({ data: await streakService.buyFreeze(req.user._id, requestId, req.validQuery.tz) });
}

export async function getTrainers(req, res) {
  res.json({ data: await trainerService.getMyTrainers(req.user._id) });
}

export async function startTrainer(req, res) {
  res.status(201).json({ data: await trainerService.startGame(req.user._id, req.body) });
}

export async function saveTrainerResult(req, res) {
  res.json({ data: await trainerService.saveResult(req.user._id, req.body) });
}
