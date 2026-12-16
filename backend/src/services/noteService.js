import { Note } from '../models/Note.js';

// Если заметки нет, отдаём пустой текст: для пользователя это не ошибка
function toResponse(note) {
  return { text: note?.text ?? '', updatedAt: note?.updatedAt ?? null };
}

// userId всегда берём из токена, поэтому чужую заметку получить нельзя
export async function getNote(userId, lessonId) {
  return toResponse(await Note.findOne({ userId, lessonId }));
}

export async function saveNote(userId, lessonId, text) {
  if (!text) {
    await Note.deleteOne({ userId, lessonId });
    return toResponse(null);
  }

  // upsert: обновить заметку, а если её нет, создать
  const note = await Note.findOneAndUpdate(
    { userId, lessonId },
    { text },
    { upsert: true, returnDocument: 'after' },
  );
  return toResponse(note);
}
