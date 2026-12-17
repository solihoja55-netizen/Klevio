import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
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

// Общая логика входа и регистрации.
// stage: idle (заполняют), sending (ждём ответ), error, success
export function useAuthForm({ send, nextPath, noAnswerText = ru.error.noAnswer }) {
  const { status } = useAuth();
  const router = useRouter();
  const formRef = useRef(null);
  const [stage, setStage] = useState('idle');
  const [errors, setErrors] = useState({});

  // Уже вошёл (например, в другой вкладке): форма не нужна
  const isAlreadyIn = status === 'user' && (stage === 'idle' || stage === 'error');
  useEffect(() => {
    if (isAlreadyIn) {
      router.replace(nextPath);
    }
  }, [isAlreadyIn, nextPath, router]);

  useEffect(() => {
    if (stage !== 'success') {
      return undefined;
    }
    const timer = setTimeout(() => router.replace(nextPath), JOY_MS);
    return () => clearTimeout(timer);
  }, [stage, nextPath, router]);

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
      setStage('success');
    } catch (error) {
      fail(toErrors(error, Object.keys(values), noAnswerText));
    }
  }

  // Поле исправляют: убираем его ошибку, и герой больше не грустит
  function handleChange(event) {
    const { name } = event.target;
    setErrors(({ [name]: removed, form, ...rest }) => rest);
    setStage('idle');
  }

  return { formRef, stage, errors, submit, fail, handleChange, isChecking: status === 'loading' || isAlreadyIn };
}
