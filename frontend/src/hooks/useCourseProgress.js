import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';

// Прогресс ученика в курсе.
// stage: loading, guest (не вошёл), new (ещё не начал), starting (отправили «Начать»), started, error
export function useCourseProgress(course) {
  const { user, status, restore } = useAuth();
  const [state, setState] = useState({ stage: 'loading' });
  const [attempt, setAttempt] = useState(0);

  const userId = user?._id;
  const isOpen = course.status === 'published';

  useEffect(() => {
    if (!userId || !isOpen) {
      return undefined;
    }
    let isOld = false; // страницу закрыли или вошёл другой ученик
    setState({ stage: 'loading' });

    api('GET', `/courses/${course._id}/progress`).then(
      ({ data }) => !isOld && setState({ stage: 'started', progress: data }),
      (error) =>
        !isOld && setState({ stage: error.code === 'COURSE_NOT_STARTED' ? 'new' : 'error' }),
    );
    return () => {
      isOld = true;
    };
  }, [userId, isOpen, course._id, attempt]);

  // true, если курс начат. startLesson — номер урока, с которого начать (необязательно)
  async function start(startLesson) {
    setState({ stage: 'starting' });
    try {
      const { data } = await api(
        'POST',
        `/courses/${course._id}/enroll`,
        startLesson ? { startLesson } : undefined,
      );
      setState({ stage: 'started', progress: data });
      return true;
    } catch (error) {
      if (error.code === 'START_ALREADY_CHOSEN') {
        setAttempt((count) => count + 1); // класс выбрали в другой вкладке: показываем прогресс
        return false;
      }
      setState({ stage: 'new', startError: error });
      return false;
    }
  }

  // Сначала смотрим, вошёл ли человек: прогресс бывает только у ученика
  if (status === 'error') {
    return { stage: 'error', retry: restore };
  }
  if (status !== 'user') {
    return { stage: status };
  }
  return { ...state, start, retry: () => setAttempt((count) => count + 1) };
}
