import * as favoriteService from '../services/favoriteService.js';

export async function list(req, res) {
  const courses = await favoriteService.listFavorites(req.user);
  res.json({ data: courses, meta: { total: courses.length } });
}

export async function add(req, res) {
  await favoriteService.addFavorite(req.user._id, req.params.id);
  res.status(204).end();
}

export async function remove(req, res) {
  await favoriteService.removeFavorite(req.user._id, req.params.id);
  res.status(204).end();
}
