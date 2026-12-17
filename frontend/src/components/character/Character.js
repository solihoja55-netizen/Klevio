import ru from '@/locales/ru.json';
import { ACCESSORIES, ANCHORS } from './accessories';
import styles from './Character.module.css';
import { HEROES } from './heroes';

// Порядок рисования: шапка ложится поверх очков
const SLOTS = ['neck', 'eyes', 'hat'];

// Герой.
// state: idle (обычный), win (радуется), sad (грустит), talking (говорит)
// wear: надетые вещи, например { hat: 'hat-cap', eyes: 'eyes-sun' }
// decorative: рядом уже есть имя или текст, поэтому программе чтения экрана герой не нужен
export function Character({ hero, state = 'idle', wear = {}, decorative = false, className = '' }) {
  // Незнакомый герой не должен ломать страницу
  const name = HEROES[hero] ? hero : 'book';
  const Body = HEROES[name];
  const label = decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': ru.heroes[name] };

  return (
    <svg
      viewBox="-10 -4 120 140"
      className={`${styles.character} ${styles[name]} ${styles[state]} ${className}`}
      {...label}
    >
      <g className={styles.body}>
        <Body sad={state === 'sad'} />
        {SLOTS.map((slot) => (
          <Accessory key={slot} slot={slot} code={wear[slot]} hero={name} />
        ))}
      </g>
    </svg>
  );
}

// Если вещь не выбрана или для неё нет рисунка, ничего не показываем
function Accessory({ slot, code, hero }) {
  if (!ACCESSORIES[code]) {
    return null;
  }
  const [x, y, size] = ANCHORS[code]?.[hero] ?? ANCHORS[slot][hero];
  return <g transform={`translate(${x} ${y}) scale(${size})`}>{ACCESSORIES[code]}</g>;
}
