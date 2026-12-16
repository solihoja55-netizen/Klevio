import * as attemptService from '../services/attemptService.js';

export async function start(req, res) {
  const { attempt, created } = await attemptService.startAttempt(req.user._id, req.params.id);
  res.status(created ? 201 : 200).json({ data: attempt });
}

export async function getOne(req, res) {
  res.json({ data: await attemptService.getAttempt(req.user._id, req.params.id) });
}

export async function answer(req, res) {
  res.json({ data: await attemptService.answerQuestion(req.user._id, req.params.id, req.body) });
}
