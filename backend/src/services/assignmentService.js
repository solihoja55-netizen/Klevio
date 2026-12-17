import mongoose from 'mongoose';
import { Assignment } from '../models/Assignment.js';
import { Lesson } from '../models/Lesson.js';
import { Submission } from '../models/Submission.js';
import { AppError } from '../utils/AppError.js';

// Список для админа
export async function listAssignments({ lessonId, page, limit }) {
  const filter = lessonId ? { lessonId } : {};
  const [assignments, total] = await Promise.all([
    Assignment.find(filter)
      .sort({ _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Assignment.countDocuments(filter),
  ]);

  return { assignments, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
}

// Задания урока вместе с работой самого ученика. Если он ещё не сдавал, submission: null.
// isOpen: урок пройден. До этого отдаём только названия, без условия задания
export async function listForStudent(userId, lessonId, { isOpen }) {
  const assignments = await Assignment.find({ lessonId }).sort({ _id: 1 });
  if (!isOpen) {
    return assignments.map(({ _id, title }) => ({ _id, title, isOpen }));
  }

  const submissions = await Submission.find({
    userId,
    assignmentId: mongoose.trusted({ $in: assignments.map((item) => item._id) }),
  });

  return assignments.map((assignment) => ({
    ...assignment.toJSON(),
    isOpen,
    submission: submissions.find((item) => item.assignmentId.equals(assignment._id)) ?? null,
  }));
}

export async function getAssignment(id) {
  const assignment = await Assignment.findById(id);
  if (!assignment) {
    throw new AppError(404, 'ASSIGNMENT_NOT_FOUND', 'Задание не найдено');
  }
  return assignment;
}

export async function createAssignment(data) {
  if (!(await Lesson.exists({ _id: data.lessonId }))) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Проверьте введённые данные', [
      { field: 'lessonId', message: 'Такого урока нет' },
    ]);
  }
  return Assignment.create(data);
}

export async function updateAssignment(id, data) {
  const assignment = await getAssignment(id);
  assignment.set(data);

  // Иначе могла бы получиться оценка 90 из 50
  if (
    assignment.isModified('maxScore') &&
    (await Submission.exists({ assignmentId: id, status: 'graded' }))
  ) {
    throw new AppError(409, 'ASSIGNMENT_GRADED', 'Оценки уже выставлены, менять maxScore нельзя');
  }
  return assignment.save();
}

export async function deleteAssignment(id) {
  const assignment = await getAssignment(id);

  // У учеников пропали бы работы и оценки
  if (await Submission.exists({ assignmentId: id })) {
    throw new AppError(409, 'ASSIGNMENT_HAS_SUBMISSIONS', 'Задание уже сдавали, удалить его нельзя');
  }

  await assignment.deleteOne();
  return assignment;
}

// Вызывает lessonService при удалении урока
export async function deleteLessonAssignments(lessonId) {
  const assignments = await Assignment.find({ lessonId }).select('_id');
  for (const { _id } of assignments) {
    await deleteAssignment(_id);
  }
}
