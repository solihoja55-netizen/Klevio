'use client';

import { createContext, useContext, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useApi } from '@/hooks/useApi';
import { useEveryMinute } from '@/hooks/useEveryMinute';
import { withTimeZone } from '@/lib/timeZone';

const StreakContext = createContext(null);

// Серия дней для шапки сайта и кабинета. Считает её только сервер, у гостя data: null
export function StreakProvider({ children }) {
  const { user } = useAuth();
  const userId = user?._id ?? null;
  const streak = useApi(userId && withTimeZone('/users/me/streak'));
  const { data, refresh, reload } = streak;

  // В соседней вкладке вошёл другой ученик: адрес запроса тот же, а серия другая
  const loadedId = useRef(userId);
  useEffect(() => {
    if (loadedId.current && userId && loadedId.current !== userId) {
      reload();
    }
    loadedId.current = userId;
  }, [userId, reload]);

  // Наступил новый день: огонёк снова серый
  useEveryMinute(() => {
    if (data && Date.now() >= Date.parse(data.nextAt)) {
      refresh();
    }
  });

  // Вернулись на вкладку: день могли засчитать в другой
  useEffect(() => {
    function handleVisible() {
      if (document.visibilityState === 'visible') {
        refresh();
      }
    }
    document.addEventListener('visibilitychange', handleVisible);
    return () => document.removeEventListener('visibilitychange', handleVisible);
  }, [refresh]);

  return <StreakContext value={streak}>{children}</StreakContext>;
}

export function useStreak() {
  return useContext(StreakContext);
}
