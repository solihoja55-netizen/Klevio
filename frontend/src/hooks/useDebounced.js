import { useEffect, useState } from 'react';

// Отдаёт значение, когда оно перестало меняться.
// Пока человек печатает, не отправляем запрос на каждую букву
export function useDebounced(value, delayMs = 400) {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return settled;
}
