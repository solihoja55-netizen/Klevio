import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';

const LOADING = { data: null, meta: null, error: null, isLoading: true };

// Загружает данные при открытии страницы: const { data, error, isLoading, reload } = useApi('/courses')
export function useApi(path) {
  const [state, setState] = useState(LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Адрес сменился или страницу закрыли: старый ответ уже не нужен
    let isOld = false;
    setState(LOADING);

    api('GET', path).then(
      ({ data, meta }) => !isOld && setState({ data, meta, error: null, isLoading: false }),
      (error) => !isOld && setState({ data: null, meta: null, error, isLoading: false }),
    );
    return () => {
      isOld = true;
    };
  }, [path, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  return { ...state, reload };
}
