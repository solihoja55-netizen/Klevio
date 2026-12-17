import { useEffect, useState } from 'react';

// Бесплатный сервер засыпает и просыпается около минуты
const SLOW_AFTER_MS = 5000;

// true, если ожидание длится дольше 5 секунд
export function useIsSlow(isWaiting) {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (!isWaiting) {
      return undefined;
    }
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);

    // Ожидание закончилось или страницу закрыли: таймер больше не нужен
    return () => {
      clearTimeout(timer);
      setIsSlow(false);
    };
  }, [isWaiting]);

  return isSlow;
}
