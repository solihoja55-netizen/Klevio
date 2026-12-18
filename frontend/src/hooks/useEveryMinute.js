import { useEffect, useRef } from 'react';

const MINUTE_MS = 60 * 1000;

// Вызывает work раз в минуту, пока вкладка открыта и видна. В фоне таймер стоит.
// startNow: первый раз сразу, а не через минуту
export function useEveryMinute(work, { startNow = false } = {}) {
  const latest = useRef(work);
  useEffect(() => {
    latest.current = work;
  });

  useEffect(() => {
    let timer;
    let lastAt = startNow ? 0 : Date.now();

    function run() {
      lastAt = Date.now();
      timer = setTimeout(run, MINUTE_MS);
      latest.current();
    }
    // Вернулись на вкладку: ждём остаток минуты, а если она уже прошла, вызываем сразу
    function schedule() {
      clearTimeout(timer);
      if (document.visibilityState === 'visible') {
        timer = setTimeout(run, Math.max(0, lastAt + MINUTE_MS - Date.now()));
      }
    }

    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [startNow]);
}
