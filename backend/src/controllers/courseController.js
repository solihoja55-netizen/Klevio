import { audited } from '../services/auditService.js';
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
  const course = await audited({ admin: req.user, action: 'course.create', body: req.body }, () =>
    courseService.createCourse(req.body),
  );
  res.status(201).json({ data: course });
}

export async function update(req, res) {
  const course = await audited({ admin: req.user, action: 'course.update', body: req.body }, () =>
    courseService.updateCourse(req.params.id, req.body),
  );
  res.json({ data: course });
}

export async function remove(req, res) {
  await audited({ admin: req.user, action: 'course.delete' }, () =>
    courseService.deleteCourse(req.params.id),
  );
  res.status(204).end();
}
