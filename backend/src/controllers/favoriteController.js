import * as favoriteService from '../services/favoriteService.js';

export async function list(req, res) {
  const courses = await favoriteService.listFavorites(req.user, req.locale);
  res.json({ data: courses, meta: { total: courses.length } });
}

export async function listLessons(req, res) {
  const lessons = await favoriteService.listFavoriteLessons(req.user, req.locale);
  res.json({ data: lessons, meta: { total: lessons.length } });
}

// req.lesson загрузил requireLessonAccess: в избранное можно добавить только открытый урок
export async function addLesson(req, res) {
  await favoriteService.addFavoriteLesson(req.user._id, req.lesson._id);
  res.status(204).end();
}

export async function removeLesson(req, res) {
  await favoriteService.removeFavoriteLesson(req.user._id, req.params.id);
  res.status(204).end();
}

export async function add(req, res) {
  await favoriteService.addFavorite(req.user._id, req.params.id);
  res.status(204).end();
}

export async function remove(req, res) {
  await favoriteService.removeFavorite(req.user._id, req.params.id);
  res.status(204).end();
}
