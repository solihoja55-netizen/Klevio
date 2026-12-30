import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { saveCurrentCourse } from '@/lib/currentCourse';
import { getHome } from '@/lib/safePath';
import { getSessionUserId } from '@/lib/session';
import { useForm } from './useForm';

const JOY_MS = 1200; // столько герой радуется, прежде чем откроется страница

// Вошли с выбранным курсом: начинаем его и возвращаем страницу, которую открыть.
// Аккаунт уже есть, поэтому неудача здесь не ошибка формы: на странице курса его можно начать снова
async function startCourse(courseId, startLesson) {
  try {
    await api('POST', `/courses/${courseId}/enroll`, startLesson ? { startLesson } : undefined);
    saveCurrentCourse(getSessionUserId(), courseId);
    return '/learn';
  } catch {
    return `/courses/${courseId}`;
  }
}

// Общая логика входа и регистрации. courseId — курс, который выбрали до входа,
// startLesson — номер урока, если выбрали и класс.
// nextPath — страница, с которой пришли. Её нет: ученика ведём в кабинет, админа в админ-панель
export function useAuthForm({ send, nextPath, courseId, startLesson }) {
  const { user, status } = useAuth();
  const router = useRouter();
  const [coursePath, setCoursePath] = useState(courseId && `/courses/${courseId}`);
  const form = useForm({
    async send(values) {
      await send(values);
      if (courseId) {
        setCoursePath(await startCourse(courseId, startLesson));
      }
    },
  });
  const { stage } = form;
  const target = coursePath || nextPath || getHome(user);

  // Уже вошёл (например, в другой вкладке): форма не нужна
  const isAlreadyIn = status === 'user' && (stage === 'idle' || stage === 'error');
  useEffect(() => {
    if (isAlreadyIn) {
      router.replace(target);
    }
  }, [isAlreadyIn, target, router]);

  useEffect(() => {
    if (stage !== 'success') {
      return undefined;
    }
    const timer = setTimeout(() => router.replace(target), JOY_MS);
    return () => clearTimeout(timer);
  }, [stage, target, router]);

  return { ...form, isChecking: status === 'loading' || isAlreadyIn };
}
