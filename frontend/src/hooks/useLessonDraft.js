import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  findErrors,
  isSameDraft,
  readLessonDraft,
  toBody,
  toDraft,
  writeLessonDraft,
} from '@/lib/lessonDraft';

const LOADING = { lesson: null, draft: null, error: null };

// Урок в редакторе.
// lesson — последний ответ сервера, draft — то, что в полях.
// isConflict: урок сохранили в другом месте, а здесь остались свои правки
export function useLessonDraft(lessonId, userId) {
  const path = `/admin/lessons/${lessonId}/editor`;
  const [state, setState] = useState(LOADING);
  const [isSending, setIsSending] = useState(false);
  const [errors, setErrors] = useState([]);
  const [isStored, setIsStored] = useState(true); // запомнил ли браузер правки

  // Показывает урок с сервера. Если с прошлого раза остались правки, возвращает их в поля
  const open = useCallback(
    (lesson) => {
      const server = toDraft(lesson);
      const stored = readLessonDraft(userId, lessonId);
      // В старом черновике может не быть полей, которые появились позже: берём их с сервера
      const saved = stored && { ...server, ...stored };
      if (saved && !isSameDraft(saved, server)) {
        setState({ lesson, draft: saved, error: null, isRestored: true });
        return;
      }
      writeLessonDraft(userId, lessonId, null);
      setState({ lesson, draft: server, error: null, isRestored: false });
    },
    [userId, lessonId],
  );

  const load = useCallback(async () => {
    setState(LOADING);
    try {
      const { data } = await api('GET', path, null, { ownerId: userId });
      open(data);
    } catch (error) {
      setState({ ...LOADING, error });
    }
  }, [path, userId, open]);

  useEffect(() => {
    load();
  }, [load]);

  const { lesson, draft } = state;
  const isDirty = Boolean(draft) && !isSameDraft(draft, toDraft(lesson));
  const isConflict = isDirty && draft.version !== lesson.version;

  // Браузер не запомнил правки: предупреждаем, если закрывают вкладку
  useEffect(() => {
    if (!isDirty || isStored) {
      return undefined;
    }
    function handleLeave(event) {
      event.preventDefault();
    }
    window.addEventListener('beforeunload', handleLeave);
    return () => window.removeEventListener('beforeunload', handleLeave);
  }, [isDirty, isStored]);

  function setDraft(next) {
    const hasChanges = !isSameDraft(next, toDraft(lesson));
    setIsStored(writeLessonDraft(userId, lessonId, hasChanges ? next : null));
    setErrors([]);
    setState((old) => ({ ...old, draft: next }));
  }

  // Возвращает true, если урок сохранён. Пока ждём ответ, поля в редакторе выключены
  async function save() {
    const found = findErrors(draft);
    setErrors(found);
    if (found.length > 0 || isSending) {
      return false;
    }

    setIsSending(true);
    try {
      const { data } = await api('PUT', path, toBody(draft), { ownerId: userId });
      writeLessonDraft(userId, lessonId, null);
      open(data);
      return true;
    } catch (error) {
      setErrors(getTexts(error));
      if (error.code === 'LESSON_CHANGED') {
        await showConflict();
      }
      return false;
    } finally {
      setIsSending(false);
    }
  }

  // Правки остаются в полях, рядом появится выбор, какой вариант оставить
  async function showConflict() {
    try {
      const { data } = await api('GET', path, null, { ownerId: userId });
      setErrors([]);
      setState((old) => ({ ...old, lesson: data }));
    } catch {
      // Останется текст ошибки, сохранить можно попробовать ещё раз
    }
  }

  return {
    ...state,
    load,
    isDirty,
    isConflict,
    isSending,
    isStored,
    errors,
    change: (changes) => setDraft({ ...draft, ...changes }),
    save,
    reset: () => {
      setDraft(toDraft(lesson));
      setState((old) => ({ ...old, isRestored: false }));
    },
    // Оставить свои правки: следующее сохранение заменит новый вариант урока
    keepMine: () => setDraft({ ...draft, version: lesson.version }),
    forget: () => writeLessonDraft(userId, lessonId, null),
  };
}

function getTexts(error) {
  const fields = Array.isArray(error.details) ? error.details : [];
  return fields.length > 0 ? [...new Set(fields.map(({ message }) => message))] : [error.message];
}
