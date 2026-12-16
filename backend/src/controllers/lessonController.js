import * as lessonService from '../services/lessonService.js';

export async function list(req, res) {
  const { lessons, meta } = await lessonService.listLessons(req.validQuery);
  res.json({ data: lessons, meta });
}

export async function getOne(req, res) {
  res.json({ data: await lessonService.getLesson(req.params.id) });
}

export async function create(req, res) {
  res.status(201).json({ data: await lessonService.createLesson(req.body) });
}

export async function update(req, res) {
  res.json({ data: await lessonService.updateLesson(req.params.id, req.body) });
}

export async function remove(req, res) {
  await lessonService.deleteLesson(req.params.id);
  res.status(204).end();
}
