'use client';

import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import styles from './GuestSteps.module.css';

const STEPS = [1, 2, 3];

// Путь гостя: выбрать раздел, посмотреть курс, создать аккаунт. Тому, кто вошёл, он не нужен
export function GuestSteps({ step }) {
  const { ui, fill } = useLocale();
  const { status } = useAuth();
  if (status === 'user') {
    return null;
  }
  return (
    <div
      className={styles.steps}
      role="img"
      aria-label={fill(ui.guest.step, { step, total: STEPS.length })}
    >
      {STEPS.map((number) => (
        <i key={number} className={number <= step ? styles.done : ''} />
      ))}
    </div>
  );
}
