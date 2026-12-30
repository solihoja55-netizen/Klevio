import { useEffect, useRef, useState } from 'react';
import { toFieldErrors } from '@/lib/errors';

// Общая логика форм входа, регистрации и сброса пароля.
// send отправляет данные на сервер и бросает ошибку, если не получилось.
// stage: idle (заполняют), sending (ждём ответ), error, success
export function useForm({ send }) {
  const formRef = useRef(null);
  const [stage, setStage] = useState('idle');
  const [errors, setErrors] = useState({});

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
      fail(toFieldErrors(error, Object.keys(values)));
      return;
    }
    setStage('success');
  }

  // Поле исправляют: убираем его ошибку, и герой больше не грустит
  function handleChange(event) {
    const { name } = event.target;
    setErrors(({ [name]: removed, form, ...rest }) => rest);
    setStage('idle');
  }

  return { formRef, stage, errors, submit, fail, handleChange };
}
