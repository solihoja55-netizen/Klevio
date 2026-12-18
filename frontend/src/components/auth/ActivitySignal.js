'use client';

import { useAuth } from '@/context/AuthContext';
import { useEveryMinute } from '@/hooks/useEveryMinute';
import { api } from '@/lib/api';

// Сообщает серверу «я на сайте», пока вкладка видна. Сама ничего не показывает.
// Время в сигнале не передаём: его считает сервер
export function ActivitySignal() {
  const { user } = useAuth();
  // key: вошёл другой человек — отсчёт начинается заново
  return user && <Signal key={user._id} userId={user._id} />;
}

function Signal({ userId }) {
  useEveryMinute(
    () => {
      // Сигнал не дошёл — не страшно, через минуту будет следующий
      api('POST', '/users/me/activity', undefined, { ownerId: userId }).catch(() => {});
    },
    { startNow: true },
  );
  return null;
}
