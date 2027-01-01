import { useCallback, useEffect, useRef } from 'react';
import { useCabinet } from '@/context/CabinetContext';

// Задачи идут пачками по 5, алмазы приходят в конце пачки. Кабинет обновляем не после каждой задачи,
// иначе быстрый ученик упрётся в лимит запросов: хватает конца пачки и ухода со страницы.
// Возвращает функцию, её вызывают после каждой верной задачи
export function usePackRefresh() {
  const { refreshRewards } = useCabinet();
  const isStale = useRef(false); // есть решённые задачи, о которых кабинет ещё не знает
  const latest = useRef(refreshRewards);
  latest.current = refreshRewards;

  useEffect(
    () => () => {
      if (isStale.current) {
        latest.current();
      }
    },
    [],
  );

  return useCallback((pack) => {
    const isPackDone = pack.done === 0;
    isStale.current = !isPackDone;
    if (isPackDone) {
      latest.current();
    }
  }, []);
}
