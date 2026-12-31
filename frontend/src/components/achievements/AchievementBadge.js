import { useLocale } from '@/context/LocaleContext';
import styles from './AchievementBadge.module.css';
import { BADGE_ICONS } from './badgeIcons';

// Цвета медали: край, тень и блик
const METALS = {
  bronze: { rim: '#d08a50', dark: '#8f4f22', light: '#f5c79f' },
  silver: { rim: '#b9c6d8', dark: '#65768f', light: '#f3f7fc' },
  gold: { rim: '#ffc83d', dark: '#b87608', light: '#fff0b8' },
};
const STARS = { bronze: 1, silver: 2, gold: 3 };

// Звезда с центром в (x, y)
function Star({ x, y }) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      d="M0-6l1.800 3.800 4.200.5-3.100 2.900.8 4.100L0 3.300l-3.700 2 .8-4.100L-6-1.700l4.200-.5z"
      fill="#fff"
    />
  );
}

// Медаль: рисунок группы, а на ленте число. У языков вместо числа звёзды: код уровня ученик не видит.
// Только картинка: что это за значок, пишет тот, кто её ставит. isReceived: false — серая
export function AchievementBadge({ item, isReceived = true, className = '' }) {
  const { formatNumber } = useLocale();
  const { rim, dark, light } = METALS[item.metal];
  const { color, picture } = BADGE_ICONS[item.icon];
  const stars = STARS[item.metal];
  return (
    <svg
      viewBox="0 0 96 104"
      className={`${styles.badge} ${isReceived ? '' : styles.locked} ${className}`}
      direction="ltr"
      aria-hidden="true"
    >
      <path d="M22 66l-8 32 14-6 9 11 9-32zM74 66l8 32-14-6-9 11-9-32z" fill={dark} />
      {/* Шестиугольник со скруглёнными углами */}
      <path d="M48 6l34 19v40L48 84 14 65V25z" fill={dark} stroke={dark} strokeWidth="10" strokeLinejoin="round" />
      <path d="M48 5l34 19v38L48 81 14 62V24z" fill={rim} stroke={rim} strokeWidth="7" strokeLinejoin="round" />
      <path d="M16 38V25L48 7l14 8" fill="none" stroke={light} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="48" cy="42" r="30" fill={color} stroke={light} strokeWidth="2.500" />
      <g transform="translate(25 16) scale(.96)">{picture}</g>
      <rect x="20" y="69" width="56" height="22" rx="8" fill={dark} />
      <rect x="20" y="67" width="56" height="21" rx="8" fill="#16294d" stroke={rim} strokeWidth="2.500" />
      {item.level ? (
        Array.from({ length: stars }, (_, i) => <Star key={i} x={48 + (i - (stars - 1) / 2) * 15} y={78} />)
      ) : (
        <text x="48" y="83.500" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="900">
          {formatNumber(item.target)}
        </text>
      )}
    </svg>
  );
}
