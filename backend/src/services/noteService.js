import mongoose from 'mongoose';
import { Note } from '../models/Note.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { listOpenLessons } from './progressService.js';

// Если заметки нет, отдаём пустой текст: для пользователя это не ошибка
function toResponse(note) {
  return { text: note?.text ?? '', updatedAt: note?.updatedAt ?? null };
}

// userId всегда берём из токена, поэтому чужую заметку получить нельзя
export async function getNote(userId, lessonId) {
  return toResponse(await Note.findOne({ userId, lessonId }));
}

// Все заметки ученика, свежие первыми. Если курс скрыли, его заметок в списке нет, но в базе они остаются
export async function listNotes(userId) {
  const open = await listOpenLessons(userId);
  const notes = await Note.find({
    userId,
    lessonId: mongoose.trusted({ $in: open.map(({ lesson }) => lesson._id) }),
  }).sort({ updatedAt: -1 });

  return notes.map(({ _id, lessonId, text, updatedAt }) => {
    const { lesson, course } = open.find((item) => item.lesson._id.equals(lessonId));
    return { _id, text, updatedAt, lesson: { _id: lessonId, title: lesson.title }, course };
  });
}

// upsert: обновить заметку, а если её нет, создать
function upsertNote(userId, lessonId, text) {
  return Note.findOneAndUpdate(
    { userId, lessonId },
    { text },
    { upsert: true, returnDocument: 'after' },
  );
}

export async function saveNote(userId, lessonId, text) {
  if (!text) {
    await Note.deleteOne({ userId, lessonId });
    return toResponse(null);
  }

  try {
    return toResponse(await upsertNote(userId, lessonId, text));
  } catch (error) {
    // Другой запрос успел создать заметку первым. Теперь она есть, и повтор её обновит
    if (isDuplicateKey(error, 'userId')) {
      return toResponse(await upsertNote(userId, lessonId, text));
    }
    throw error;
  }
}
