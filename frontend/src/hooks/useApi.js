import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocale } from '@/context/LocaleContext';
import { api } from '@/lib/api';

const LOADING = { data: null, meta: null, error: null, isLoading: true };

// Загружает данные при открытии страницы: const { data, error, isLoading, reload } = useApi('/courses').
// reload начинает заново и показывает загрузку, refresh обновляет данные незаметно
export function useApi(path) {
  const { code } = useLocale();
  const [state, setState] = useState(LOADING);
  const [attempt, setAttempt] = useState(0);
  const latest = useRef(0); // номер последнего запроса: ответы на прошлые уже не нужны

  useEffect(() => {
    latest.current += 1;
    const number = latest.current;
    setState(LOADING);

    api('GET', path).then(
      ({ data, meta }) =>
        latest.current === number && setState({ data, meta, error: null, isLoading: false }),
      (error) =>
        latest.current === number && setState({ data: null, meta: null, error, isLoading: false }),
    );
    // Адрес сменился или страницу закрыли
    return () => {
      latest.current += 1;
    };
  }, [path, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);

  const refresh = useCallback(async () => {
    latest.current += 1;
    const number = latest.current;
    try {
      const { data, meta } = await api('GET', path);
      if (latest.current === number) {
        setState({ data, meta, error: null, isLoading: false });
      }
    } catch (error) {
      // Прежние данные остаются. Если их ещё не было, показываем ошибку
      if (latest.current === number) {
        setState((old) => (old.data ? old : { data: null, meta: null, error, isLoading: false }));
      }
    }
  }, [path]);

  // Сменили язык интерфейса: сервер пришлёт те же данные с переводом
  const loadedCode = useRef(code);
  useEffect(() => {
    if (loadedCode.current !== code) {
      loadedCode.current = code;
      refresh();
    }
  }, [code, refresh]);

  return { ...state, reload, refresh };
}
