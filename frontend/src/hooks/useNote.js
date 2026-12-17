import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';

const SAVE_DELAY_MS = 1500; // сохраняем, когда человек перестал печатать

// Черновик лежит в браузере, пока сервер не подтвердил сохранение.
// Поэтому текст переживёт и ошибку сервера, и закрытую вкладку.
// В ключе есть id ученика, поэтому другой ученик в этом браузере чужой черновик не увидит
function readDraft(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeDraft(key, draft) {
  try {
    if (draft) {
      localStorage.setItem(key, JSON.stringify(draft));
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // Хранилище запрещено: текст останется только на странице
  }
}

// Что показать, если с прошлого раза остался черновик
function mergeDraft(draft, server) {
  if (!draft) {
    return server.text;
  }
  // Заметку на сервере с тех пор не меняли, или черновик её уже содержит
  if (draft.updatedAt === server.updatedAt || draft.text.includes(server.text)) {
    return draft.text;
  }
  // Заметку успели изменить на другом устройстве. Оставляем оба текста
  return server.text.includes(draft.text) ? server.text : `${server.text}\n\n${draft.text}`;
}

// Заметка, которая сохраняется сама.
// stage: loading, loadError, idle, typing (есть несохранённое), saving, saved, error
export function useNote(lessonId, userId) {
  const path = `/lessons/${lessonId}/note`;
  const draftKey = `klevio-note:${userId}:${lessonId}`;

  const [text, setText] = useState('');
  const [status, setStatus] = useState({ stage: 'loading' });
  const [attempt, setAttempt] = useState(0);

  // То, что нужно самому сохранению. В ref, а не в state: таймеру и ответу сервера
  // нужны свежие значения, а не те, что были при отрисовке
  const note = useRef({ text: '', savedText: '', updatedAt: null, isSending: false, timer: null });

  function schedule() {
    clearTimeout(note.current.timer);
    note.current.timer = setTimeout(save, SAVE_DELAY_MS);
  }

  function change(nextText) {
    note.current.text = nextText;
    setText(nextText);
    setStatus({ stage: 'typing' });
    writeDraft(draftKey, { text: nextText, updatedAt: note.current.updatedAt });
    schedule();
  }

  async function save() {
    const current = note.current;
    clearTimeout(current.timer);
    // Запросы идут по одному, иначе старый текст мог бы прийти на сервер последним
    if (current.isSending) {
      return;
    }

    const sentText = current.text;
    current.isSending = true;
    setStatus({ stage: 'saving' });
    try {
      const { data } = await api('PUT', path, { text: sentText }, { ownerId: userId });
      current.savedText = sentText;
      current.updatedAt = data.updatedAt;
      if (current.text === sentText) {
        writeDraft(draftKey, null);
        setStatus({ stage: 'saved' });
      } else {
        // Пока ждали ответ, человек печатал дальше
        writeDraft(draftKey, { text: current.text, updatedAt: data.updatedAt });
        setStatus({ stage: 'typing' });
        schedule();
      }
    } catch (error) {
      setStatus({ stage: 'error', reason: error.message });
    } finally {
      current.isSending = false;
    }
  }

  useEffect(() => {
    let isOld = false;
    setStatus({ stage: 'loading' });

    api('GET', path, null, { ownerId: userId }).then(
      ({ data }) => {
        if (isOld) {
          return;
        }
        Object.assign(note.current, { savedText: data.text, updatedAt: data.updatedAt });
        const merged = mergeDraft(readDraft(draftKey), data);
        if (merged === data.text) {
          note.current.text = merged;
          writeDraft(draftKey, null);
          setText(merged);
          setStatus({ stage: 'idle' });
        } else {
          change(merged); // черновик не дошёл до сервера в прошлый раз
        }
      },
      () => !isOld && setStatus({ stage: 'loadError' }),
    );
    return () => {
      isOld = true;
    };
  }, [path, draftKey, userId, attempt]);

  // Ушли со страницы раньше, чем сработал таймер: сохраняем сразу
  useEffect(
    () => () => {
      if (note.current.text !== note.current.savedText) {
        save();
      }
    },
    [],
  );

  return { ...status, text, change, save, reload: () => setAttempt((count) => count + 1) };
}
