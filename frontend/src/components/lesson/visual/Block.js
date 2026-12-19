import { useLocale } from '@/context/LocaleContext';
import styles from './Block.module.css';

// Пронумерованный блок урока. action — кнопка справа от заголовка
export function Block({ number, title, action, children }) {
  return (
    <section className={styles.block}>
      <div className={styles.head}>
        <span className={styles.number} aria-hidden="true">
          {number}
        </span>
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

// Сообщение появляется в том блоке, где нажали
export function VoiceProblem() {
  const { ui } = useLocale();
  return (
    <p className={styles.problem} role="alert">
      {ui.lesson.noVoice}
    </p>
  );
}

export function SpeakerIcon({ isActive }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${styles.speaker} ${isActive ? styles.sounding : ''}`}
      aria-hidden="true"
    >
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M16 9q2 3 0 6" />
      <path d="M19 6q4 6 0 12" />
    </svg>
  );
}
