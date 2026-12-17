'use client';

import { useIsSlow } from '@/hooks/useIsSlow';
import ru from '@/locales/ru.json';
import styles from './SlowNote.module.css';

// «Сервер просыпается, подождите», если ждём дольше 5 секунд. Для форм и шапки, где Loader не подходит
export function SlowNote({ isWaiting }) {
  const isSlow = useIsSlow(isWaiting);
  return (
    <span className={styles.note} role="status">
      {isWaiting && isSlow && ru.loading.slow}
    </span>
  );
}
