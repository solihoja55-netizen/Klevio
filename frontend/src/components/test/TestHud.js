import { Diamond } from '@/components/ui/Diamond';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useLocale } from '@/context/LocaleContext';
import { formatTime } from '@/lib/text';
import styles from './TestHud.module.css';

const MAX_LIVES = 3;
const HURRY_SECONDS = 30;

// Верхняя строка теста: сколько пройдено, время, жизни и алмазы.
// loss: что отнял последний ответ, вылетает рядом со значком
export function TestHud({ attempt, secondsLeft, loss }) {
  const { ui, fill } = useLocale();
  const t = ui.test;
  const { questions, lives, possibleDiamonds } = attempt;
  const answered = questions.filter(({ answer }) => answer).length;

  return (
    <div className={styles.hud}>
      <div className={styles.progress}>
        <ProgressBar
          percent={(answered / questions.length) * 100}
          label={fill(t.progress, { done: answered, total: questions.length })}
        />
      </div>
      <span
        className={secondsLeft <= HURRY_SECONDS ? styles.hurry : ''}
        role="timer"
        aria-label={t.time}
      >
        {formatTime(secondsLeft)}
      </span>
      <span role="img" aria-label={fill(t.lives, { count: lives })}>
        {Array.from({ length: MAX_LIVES }, (_, i) => (
          <Heart key={i} isFull={i < lives} />
        ))}
        {loss?.lives > 0 && <b className={styles.loss}>−{loss.lives}</b>}
      </span>
      <span role="img" aria-label={fill(t.diamonds, { count: possibleDiamonds })}>
        <Diamond /> {possibleDiamonds}
        {loss?.diamonds > 0 && <b className={styles.loss}>−{loss.diamonds}</b>}
      </span>
    </div>
  );
}

function Heart({ isFull }) {
  return (
    <svg className={`${styles.heart} ${isFull ? '' : styles.empty}`} viewBox="0 0 24 24">
      <path
        d="M12 21C3 14 1 10 2 7c2-5 8-4 10 0 2-4 8-5 10 0 1 3-1 7-10 14z"
        fill={isFull ? '#e8452c' : 'currentColor'}
      />
    </svg>
  );
}
