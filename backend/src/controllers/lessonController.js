import { audited } from '../services/auditService.js';
import * as lessonService from '../services/lessonService.js';

export async function list(req, res) {
  const { lessons, meta } = await lessonService.listLessons(req.validQuery);
  res.json({ data: lessons, meta });
}

export async function getOne(req, res) {
  res.json({ data: await lessonService.getLesson(req.params.id) });
}

export async function create(req, res) {
  const lesson = await audited({ admin: req.user, action: 'lesson.create', body: req.body }, () =>
    lessonService.createLesson(req.body),
  );
  res.status(201).json({ data: lesson });
}

export async function update(req, res) {
  const lesson = await audited({ admin: req.user, action: 'lesson.update', body: req.body }, () =>
    lessonService.updateLesson(req.params.id, req.body),
  );
  res.json({ data: lesson });
}

export async function remove(req, res) {
  await audited({ admin: req.user, action: 'lesson.delete' }, () =>
    lessonService.deleteLesson(req.params.id),
  );
  res.status(204).end();
}
