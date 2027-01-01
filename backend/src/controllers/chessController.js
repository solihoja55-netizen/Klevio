import * as chessGameService from '../services/chessGameService.js';
import { getOverview as readOverview } from '../services/chessProfileService.js';
import * as chessPuzzleService from '../services/chessPuzzleService.js';
import * as chessStepService from '../services/chessStepService.js';
import { getExamplePuzzle } from '../services/puzzleService.js';

export async function getOverview(req, res) {
  res.json({ data: await readOverview(req.user._id) });
}

export async function getExample(req, res) {
  res.json({ data: await getExamplePuzzle() });
}

export async function openPuzzle(req, res) {
  res.json({ data: await chessPuzzleService.openPuzzle(req.user._id) });
}

export async function answerPuzzle(req, res) {
  res.json({ data: await chessPuzzleService.answerPuzzle(req.user._id, req.body) });
}

// Шаги урока. req.lesson загрузил middleware requireLessonAccess
export async function openSteps(req, res) {
  const { isRestart } = req.body;
  res.json({ data: await chessStepService.openSteps(req.user._id, req.lesson, isRestart) });
}

export async function moveStep(req, res) {
  res.json({ data: await chessStepService.moveStep(req.user._id, req.lesson, req.body) });
}

export async function answerStep(req, res) {
  res.json({ data: await chessStepService.answerStep(req.user._id, req.lesson, req.body) });
}

export async function listGames(req, res) {
  res.json({ data: await chessGameService.listGames(req.user._id) });
}

export async function saveGame(req, res) {
  res.json({ data: await chessGameService.saveGame(req.user._id, req.body) });
}
