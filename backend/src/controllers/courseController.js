import * as courseService from '../services/courseService.js';

// Для всех: без скрытых курсов
export async function list(req, res) {
  const { courses, meta } = await courseService.listPublicCourses(req.validQuery);
  res.json({ data: courses, meta });
}

export async function getOne(req, res) {
  res.json({ data: await courseService.getPublicCourse(req.params.id) });
}

// Для админа: все курсы
export async function adminList(req, res) {
  const { courses, meta } = await courseService.listAllCourses(req.validQuery);
  res.json({ data: courses, meta });
}

export async function adminGetOne(req, res) {
  res.json({ data: await courseService.getCourse(req.params.id) });
}

export async function create(req, res) {
  res.status(201).json({ data: await courseService.createCourse(req.body) });
}

export async function update(req, res) {
  res.json({ data: await courseService.updateCourse(req.params.id, req.body) });
}

export async function remove(req, res) {
  await courseService.deleteCourse(req.params.id);
  res.status(204).end();
}
