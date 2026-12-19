'use client';

import { useLocale } from '@/context/LocaleContext';
import { useIsSlow } from '@/hooks/useIsSlow';
import styles from './SlowNote.module.css';

// «Сервер просыпается, подождите», если ждём дольше 5 секунд. Для форм и шапки, где Loader не подходит
export function SlowNote({ isWaiting }) {
  const { ui } = useLocale();
  const isSlow = useIsSlow(isWaiting);
  return (
    <span className={styles.note} role="status">
      {isWaiting && isSlow && ui.loading.slow}
    </span>
  );
}
