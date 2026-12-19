import * as attemptService from '../services/attemptService.js';

export async function getTestInfo(req, res) {
  res.json({ data: await attemptService.getTestInfo(req.user._id, req.params.id, req.locale) });
}

export async function start(req, res) {
  const { attempt, created } = await attemptService.startAttempt(
    req.user._id,
    req.params.id,
    req.locale,
  );
  res.status(created ? 201 : 200).json({ data: attempt });
}

export async function getOne(req, res) {
  res.json({ data: await attemptService.getAttempt(req.user._id, req.params.id, req.locale) });
}

export async function listMy(req, res) {
  const { attempts, meta } = await attemptService.listMyAttempts(req.user._id, req.validQuery);
  res.json({ data: attempts, meta });
}

export async function finish(req, res) {
  res.json({ data: await attemptService.giveUpAttempt(req.user._id, req.params.id, req.locale) });
}

export async function answer(req, res) {
  res.json({ data: await attemptService.answerQuestion(req.user._id, req.params.id, req.body) });
}
