import { useEffect, useEffectEvent, useState } from 'react';

// Обратный отсчёт. Сколько осталось, говорит сервер в каждом ответе (attempt.secondsLeft),
// здесь только показываем. onEnd вызывается один раз, когда время вышло
export function useSecondsLeft(attempt, onEnd) {
  const [secondsLeft, setSecondsLeft] = useState(attempt.secondsLeft);
  const handleEnd = useEffectEvent(onEnd);

  useEffect(() => {
    if (attempt.status !== 'active') {
      return undefined; // тест закончен: оставляем время, на котором остановились
    }
    setSecondsLeft(attempt.secondsLeft);

    // Считаем от часов, а не по числу срабатываний: в фоновой вкладке таймер отстаёт
    const endsAt = Date.now() + attempt.secondsLeft * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) {
        clearInterval(timer);
        handleEnd();
      }
    }, 500);
    return () => clearInterval(timer);
  }, [attempt]);

  return secondsLeft;
}
