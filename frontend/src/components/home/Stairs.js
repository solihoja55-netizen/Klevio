import { CharacterFigure } from '@/components/character/Character';
import { useLocale } from '@/context/LocaleContext';
import styles from './Stairs.module.css';

// \uFE0E просит показать символ буквой, а не цветным эмодзи
const STEPS = [
  { hero: 'book', sign: 'Aa' },
  { hero: 'calc', sign: '√x' },
  { hero: 'queen', sign: '♛\uFE0E' },
  { hero: 'robot', sign: '</>' },
];

const STEP_WIDTH = 120;
const STEP_RISE = 55; // насколько каждая ступень выше прошлой

export function Stairs() {
  const { ui } = useLocale();
  return (
    <svg
      className={styles.stairs}
      viewBox="0 -78 520 408"
      direction="ltr" // чтобы √x не перевернулся в арабском
      role="img"
      aria-label={ui.home.stairs}
    >
      {STEPS.map(({ hero, sign }, i) => {
        const x = 20 + i * STEP_WIDTH;
        const y = 240 - i * STEP_RISE;
        return (
          <g key={hero}>
            <rect x={x} y={y} width={STEP_WIDTH} height={330 - y} fill="#fff" />
            <rect x={x} y={y} width={STEP_WIDTH} height="14" fill="#bcd8ff" />
            <text className={styles.sign} x={x + STEP_WIDTH / 2} y={y + 62}>
              {sign}
            </text>
          </g>
        );
      })}
      {/* Герои отдельно и после ступеней, чтобы соседняя ступень не закрыла руку */}
      {STEPS.map(({ hero }, i) => (
        <g key={hero} transform={`translate(${34 + i * STEP_WIDTH} ${116 - i * STEP_RISE}) scale(0.92)`}>
          <CharacterFigure hero={hero} />
        </g>
      ))}
      <g className={styles.gem}>
        <path d="M66 0h44l18 25-40 42L48 25z" fill="#2ba7df" />
        <path d="M66 0h44l-11 25H77zM77 25l11 42 11-42z" fill="#c9efff" />
      </g>
    </svg>
  );
}
