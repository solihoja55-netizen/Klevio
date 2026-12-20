import { LEVELS } from '@/lib/levels';
import styles from './LevelBars.module.css';

// Пять полосок, как сигнал связи: у новичка все пустые, у самого сильного все синие.
// Рядом всегда написано название уровня, поэтому программе чтения экрана они не нужны
export function LevelBars({ level }) {
  const filled = LEVELS.findIndex(({ code }) => code === level);
  return (
    <span className={styles.bars} aria-hidden="true">
      {LEVELS.slice(1).map(({ code }, i) => (
        <i key={code} className={i < filled ? styles.on : undefined} />
      ))}
    </span>
  );
}
