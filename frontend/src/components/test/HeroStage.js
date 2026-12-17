import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import styles from './HeroStage.module.css';

const COLORS = ['#ffc83d', '#1fc7b4', '#ff7a59', '#9a6cf5'];

// Куда летит каждый кусочек конфетти. Считаем один раз
const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  '--x': `${Math.round(Math.cos(i * 0.7) * (70 + i * 7))}px`,
  '--y': `${Math.round(Math.sin(i * 0.7) * 80 - 40)}px`,
  background: COLORS[i % COLORS.length],
}));

// Герой раздела на цветной площадке. Радуется с конфетти, если ответ верный
export function HeroStage({ hero, state = 'idle' }) {
  return (
    <div className={styles.stage} style={HERO_THEMES[hero]}>
      <Character hero={hero} state={state} className={styles.hero} decorative />
      {state === 'win' && (
        <span aria-hidden="true">
          {CONFETTI.map((style, i) => (
            <i key={i} className={styles.piece} style={style} />
          ))}
        </span>
      )}
    </div>
  );
}
