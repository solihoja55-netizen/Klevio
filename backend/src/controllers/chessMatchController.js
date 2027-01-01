import * as chessMatchService from '../services/chessMatchService.js';

export async function listMatches(req, res) {
  res.json({ data: await chessMatchService.listMatches(req.user._id) });
}

export async function createMatch(req, res) {
  res.status(201).json({ data: await chessMatchService.createMatch(req.user._id, req.body) });
}

export async function readMatch(req, res) {
  const { version } = req.validQuery;
  res.json({ data: await chessMatchService.readMatch(req.user._id, req.params.code, version) });
}

export async function acceptMatch(req, res) {
  res.json({ data: await chessMatchService.acceptMatch(req.user._id, req.params.code) });
}

export async function cancelInvite(req, res) {
  await chessMatchService.cancelInvite(req.user._id, req.params.code);
  res.status(204).end();
}

export async function moveInMatch(req, res) {
  res.json({ data: await chessMatchService.moveInMatch(req.user._id, req.params.code, req.body) });
}

export async function actInMatch(req, res) {
  const { action } = req.body;
  res.json({ data: await chessMatchService.actInMatch(req.user._id, req.params.code, action) });
}
