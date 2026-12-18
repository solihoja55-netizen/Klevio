import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { saveCurrentCourse } from '@/lib/currentCourse';
import { getHome } from '@/lib/safePath';
import { getSessionUserId } from '@/lib/session';
import ru from '@/locales/ru.json';

const JOY_MS = 1200; // столько герой радуется, прежде чем откроется страница

// Ошибки API → { поле: текст }. Ключ form — ошибка всей формы
function toErrors(error, fields, noAnswerText) {
  if (error.isUnavailable) {
    return { form: noAnswerText };
  }
  if (error.code === 'EMAIL_TAKEN') {
    return { email: error.message };
  }

  const errors = {};
  for (const { field, message } of error.details ?? []) {
    const key = fields.includes(field) ? field : 'form';
    errors[key] ??= message; // у одного поля показываем одну ошибку
  }
  return Object.keys(errors).length > 0 ? errors : { form: error.message };
}

// Вошли с выбранным курсом: начинаем его и возвращаем страницу, которую открыть.
// Аккаунт уже есть, поэтому неудача здесь не ошибка формы: на странице курса его можно начать снова
async function startCourse(courseId) {
  try {
    await api('POST', `/courses/${courseId}/enroll`);
    saveCurrentCourse(getSessionUserId(), courseId);
    return '/learn';
  } catch {
    return `/courses/${courseId}`;
  }
}

// Общая логика входа и регистрации. courseId — курс, который выбрали до входа.
// nextPath — страница, с которой пришли. Её нет: ученика ведём в кабинет, админа в админ-панель
// stage: idle (заполняют), sending (ждём ответ), error, success
export function useAuthForm({ send, nextPath, courseId, noAnswerText = ru.error.noAnswer }) {
  const { user, status } = useAuth();
  const router = useRouter();
  const formRef = useRef(null);
  const [stage, setStage] = useState('idle');
  const [errors, setErrors] = useState({});
  const [coursePath, setCoursePath] = useState(courseId && `/courses/${courseId}`);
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

  // Ставим курсор в первое поле с ошибкой
  useEffect(() => {
    if (stage === 'error') {
      formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
    }
  }, [stage, errors]);

  function fail(nextErrors) {
    setErrors(nextErrors);
    setStage('error');
  }

  async function submit(values) {
    setErrors({});
    setStage('sending');
    try {
      await send(values);
    } catch (error) {
      fail(toErrors(error, Object.keys(values), noAnswerText));
      return;
    }
    if (courseId) {
      setCoursePath(await startCourse(courseId));
    }
    setStage('success');
  }

  // Поле исправляют: убираем его ошибку, и герой больше не грустит
  function handleChange(event) {
    const { name } = event.target;
    setErrors(({ [name]: removed, form, ...rest }) => rest);
    setStage('idle');
  }

  return { formRef, stage, errors, submit, fail, handleChange, isChecking: status === 'loading' || isAlreadyIn };
}
