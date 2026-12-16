import { Note } from '../models/Note.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';

// Если заметки нет, отдаём пустой текст: для пользователя это не ошибка
function toResponse(note) {
  return { text: note?.text ?? '', updatedAt: note?.updatedAt ?? null };
}

// userId всегда берём из токена, поэтому чужую заметку получить нельзя
export async function getNote(userId, lessonId) {
  return toResponse(await Note.findOne({ userId, lessonId }));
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
