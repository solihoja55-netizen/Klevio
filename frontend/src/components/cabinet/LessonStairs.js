import Link from 'next/link';
import { Character } from '@/components/character/Character';
import { LockIcon } from '@/components/ui/LockIcon';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import styles from './LessonStairs.module.css';

// Насколько ступень сдвинута вправо: лестница идёт вверх, потом обратно
const SHIFTS = [0, 1, 2, 3, 2, 1];

// Какой урок открыт, решает сервер (progress.openLessonIds). Закрытый урок он не отдаст и по прямой ссылке.
// first — номер первого урока: у раздела курса он не 1.
// onOpen — если курс ещё не начат: открытая ступень сначала начинает его
export function LessonStairs({ lessons, progress, hero, first = 1, onOpen }) {
  const { ui } = useLocale();
  const t = ui.cabinet.learn;
  const { showToast } = useCabinet();

  return (
    <ol className={styles.stairs} start={first}>
      {lessons.map(({ _id, title }, i) => {
        const isDone = progress.completedLessons.includes(_id);
        const isNow = _id === progress.nextLessonId;
        // open — пропущенный урок: он появился в курсе, когда ученик уже ушёл дальше
        const isOpen = progress.openLessonIds.includes(_id);
        const state = (isDone && 'done') || (isNow && 'now') || (isOpen && 'open') || 'locked';
        const content = (
          <>
            <b className={styles.number}>{first + i}</b>
            <span className={styles.title}>
              <bdi>{title}</bdi>
              <small>{state === 'open' ? t.now : t[state]}</small>
            </span>
            {isDone && <DoneIcon />}
            {state === 'locked' && <LockIcon className={styles.icon} />}
          </>
        );
        const className = `${styles.step} ${styles[state] ?? ''}`;

        return (
          <li key={_id} className={styles.row} style={{ '--shift': SHIFTS[i % SHIFTS.length] }}>
            {state === 'locked' || onOpen ? (
              <button
                type="button"
                className={className}
                onClick={state === 'locked' ? () => showToast(t.lockedClick) : onOpen}
              >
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
