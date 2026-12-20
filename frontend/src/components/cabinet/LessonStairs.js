import Link from 'next/link';
import { Character } from '@/components/character/Character';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import styles from './LessonStairs.module.css';

// Насколько ступень сдвинута вправо: лестница идёт вверх, потом обратно
const SHIFTS = [0, 1, 2, 3, 2, 1];

// Какой урок открыт, решает сервер (progress.openLessonIds). Закрытый урок он не отдаст и по прямой ссылке
export function LessonStairs({ lessons, progress, hero }) {
  const { ui } = useLocale();
  const t = ui.cabinet.learn;
  const { showToast } = useCabinet();

  return (
    <ol className={styles.stairs}>
      {lessons.map(({ _id, title }, i) => {
        const isDone = progress.completedLessons.includes(_id);
        const isNow = _id === progress.nextLessonId;
        // open — пропущенный урок: он появился в курсе, когда ученик уже ушёл дальше
        const isOpen = progress.openLessonIds.includes(_id);
        const state = (isDone && 'done') || (isNow && 'now') || (isOpen && 'open') || 'locked';
        const content = (
          <>
            <b className={styles.number}>{i + 1}</b>
            <span className={styles.title}>
              <bdi>{title}</bdi>
              <small>{state === 'open' ? t.now : t[state]}</small>
            </span>
            {isDone && <DoneIcon />}
            {state === 'locked' && <LockIcon />}
          </>
        );
        const className = `${styles.step} ${styles[state] ?? ''}`;

        return (
          <li key={_id} className={styles.row} style={{ '--shift': SHIFTS[i % SHIFTS.length] }}>
            {state === 'locked' ? (
              <button type="button" className={className} onClick={() => showToast(t.lockedClick)}>
                {content}
              </button>
            ) : (
              <Link href={`/lessons/${_id}`} className={className}>
                {content}
              </Link>
            )}
            {isNow && <Character hero={hero} state="talking" className={styles.hero} decorative />}
          </li>
        );
      })}
    </ol>
  );
}

function DoneIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="#2f9e63" />
      <path
        d="M9 16l5 5 9-10"
        stroke="#fff"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="6" y="14" width="20" height="15" rx="4" fill="#8fa3c4" />
      <path d="M10 14v-4a6 6 0 0112 0v4" stroke="#8fa3c4" strokeWidth="3.500" fill="none" />
    </svg>
  );
}
