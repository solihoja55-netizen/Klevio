import { Arms, Eye, Legs, Mouth, Tear } from './parts';
import styles from './Character.module.css';

// Рисунки из макета. Все герои стоят на одной линии и нарисованы в поле 100 × 130.
// sad меняет только лицо, движение задаёт Character.module.css

// Книга
function Book({ sad }) {
  return (
    <>
      <Legs left={32} right={66} top={112} />
      <Arms y={70} left={10} right={88} />
      <rect x="14" y="16" width="78" height="104" rx="14" fill="#e39a12" />
      <path d="M22 102h64v12H28q-8 0-8-6z" fill="#fff" />
      <rect x="8" y="10" width="80" height="95" rx="14" fill="#ffc83d" />
      <path d="M62 2h16v32l-8-7-8 7z" fill="#e8452c" />
      <path d="M18 24v66" stroke="#ffe08a" strokeWidth="5" strokeLinecap="round" />
      <Eye x={37} y={52} r={12} sad={sad} />
      <Eye x={66} y={52} r={12} sad={sad} />
      <Mouth x={51} y={72} sad={sad} />
      {sad && <Tear x={26} y={60} />}
    </>
  );
}

// Калькулятор
function Calc({ sad }) {
  return (
    <>
      <Legs left={34} right={66} top={112} />
      <Arms y={78} left={12} right={88} />
      <rect x="10" y="8" width="80" height="110" rx="18" fill="#0f9c8d" />
      <rect x="10" y="8" width="80" height="102" rx="18" fill="#1fc7b4" />
      <rect x="18" y="17" width="64" height="50" rx="12" fill="#e9fffb" />
      <Eye x={37} y={36} r={9} sad={sad} />
      <Eye x={63} y={36} r={9} sad={sad} />
      <Mouth x={50} y={48} sad={sad} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          className={styles.key}
          style={{ animationDelay: `${i * 0.3}s` }}
          x={20 + (i % 3) * 21}
          y={i > 2 ? 91 : 74}
          width="18"
          height="12"
          rx="4"
          fill={i === 5 ? '#ffc83d' : '#fff'}
        />
      ))}
      {sad && <Tear x={27} y={42} />}
    </>
  );
}

// Ферзь
function Queen({ sad }) {
  return (
    <>
      <Arms y={86} left={22} right={78} />
      <path d="M36 84h28l8 28H28z" fill="#7d4fe0" />
      <path d="M13 25l17 17 5-28 15 22 15-22 5 28 17-17-9 46q-28 14-56 0z" fill="#6a3fd0" />
      <path d="M22 44q28-12 56 0l-2 34q-26 12-52 0z" fill="#9a6cf5" />
      <circle cx="12" cy="22" r="7" fill="#ffc83d" />
      <circle cx="35" cy="11" r="7" fill="#ffc83d" />
      <circle cx="65" cy="11" r="7" fill="#ffc83d" />
      <circle cx="88" cy="22" r="7" fill="#ffc83d" />
      <rect x="20" y="80" width="60" height="10" rx="5" fill="#b593ff" />
      <rect x="14" y="111" width="72" height="20" rx="10" fill="#6a3fd0" />
      <rect x="14" y="108" width="72" height="14" rx="7" fill="#b593ff" />
      <Eye x={37} y={54} r={10} sad={sad} />
      <Eye x={63} y={54} r={10} sad={sad} />
      <Mouth x={50} y={66} sad={sad} />
      {sad && <Tear x={26} y={60} />}
    </>
  );
}

// Робот
function Robot({ sad }) {
  return (
    <>
      <path d="M50 24V8" stroke="var(--limb)" strokeWidth="5" />
      <circle className={styles.blinkLight} cx="50" cy="6" r="7" fill="#ffc83d" />
      <Arms y={98} left={24} right={76} />
      <rect x="28" y="78" width="44" height="36" rx="12" fill="#e2532f" />
      <path d="M42 88l-6 7 6 7M58 88l6 7-6 7" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M38 118h8l-4 12zM54 118h8l-4 12z" fill="#ffc83d" />
      <rect x="10" y="20" width="80" height="60" rx="20" fill="#ff7a59" />
      <rect x="18" y="29" width="64" height="42" rx="15" fill="#16294d" />
      <g className={styles.scan}>
        {sad ? (
          <path d="M30 48l12-5M70 48l-12-5M42 62q8-7 16 0" fill="none" stroke="#7ee7ff" strokeWidth="4" strokeLinecap="round" />
        ) : (
          <>
            <g className={styles.blink}>
              <rect x="31" y="38" width="11" height="15" rx="5" fill="#7ee7ff" />
              <rect x="58" y="38" width="11" height="15" rx="5" fill="#7ee7ff" />
            </g>
            <path className={styles.mouth} d="M42 58q8 7 16 0" fill="none" stroke="#7ee7ff" strokeWidth="4" strokeLinecap="round" />
          </>
        )}
      </g>
      {sad && <Tear x={30} y={50} />}
    </>
  );
}

// Колба
function Flask({ sad }) {
  return (
    <>
      <Legs left={34} right={66} top={112} />
      <Arms y={92} left={16} right={84} />
      <path d="M39 8v26L9 98q-6 20 14 20h54q20 0 14-20L61 34V8z" fill="#f4feff" stroke="#8fc7d6" strokeWidth="2" />
      <path d="M27 60q12-7 23 0t23 0l18 38q6 20-14 20H23q-20 0-14-20z" fill="#37c77f" />
      <rect x="33" y="2" width="34" height="10" rx="5" fill="#8fc7d6" />
      <circle className={styles.bubble} cx="45" cy="56" r="4" fill="#37c77f" />
      <circle className={styles.bubble} style={{ animationDelay: '0.7s' }} cx="55" cy="54" r="5" fill="#37c77f" />
      <circle className={styles.bubble} style={{ animationDelay: '1.3s' }} cx="50" cy="58" r="3" fill="#37c77f" />
      <Eye x={37} y={80} r={11} sad={sad} />
      <Eye x={63} y={80} r={11} sad={sad} />
      <Mouth x={50} y={94} sad={sad} />
      {sad && <Tear x={26} y={86} />}
    </>
  );
}

// Атом
function Atom({ sad }) {
  return (
    <>
      <Legs left={38} right={62} top={90} />
      <g className={styles.orbit}>
        <ellipse cx="50" cy="56" rx="54" ry="19" transform="rotate(28 50 56)" fill="none" stroke="#7ee7ff" strokeWidth="4" />
        <ellipse cx="50" cy="56" rx="54" ry="19" transform="rotate(-28 50 56)" fill="none" stroke="#ffc83d" strokeWidth="4" />
        <circle cx="98" cy="81" r="7" fill="#7ee7ff" />
        <circle cx="2" cy="81" r="7" fill="#ffc83d" />
      </g>
      <circle cx="50" cy="56" r="36" fill="#ff7a59" />
      <path d="M26 42q8-14 22-15" stroke="#ffb39e" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Eye x={37} y={54} r={11} sad={sad} />
      <Eye x={63} y={54} r={11} sad={sad} />
      <Mouth x={50} y={69} sad={sad} />
      {sad && <Tear x={27} y={60} />}
    </>
  );
}

// Лампочка
function Bulb({ sad }) {
  return (
    <>
      <g className={styles.rays} stroke="#fff" strokeWidth="5" strokeLinecap="round">
        <path d="M50-2v-6M12 12L7 7M88 12l5-5M0 46h-7M100 46h7" />
      </g>
      <Legs left={43} right={57} top={110} />
      <Arms y={70} left={16} right={84} />
      <path d="M50 4a42 42 0 0 0-28 73q8 7 10 15h36q2-8 10-15A42 42 0 0 0 50 4z" fill="#ffd23d" />
      <path d="M22 36q6-16 20-20" stroke="#fff0a8" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="32" y="90" width="36" height="24" rx="8" fill="#5b6c8f" />
      <path d="M33 98h34M33 106h34" stroke="#a9b8d6" strokeWidth="3" />
      <Eye x={37} y={46} r={11} sad={sad} />
      <Eye x={63} y={46} r={11} sad={sad} />
      <Mouth x={50} y={62} sad={sad} />
      {sad && <Tear x={27} y={52} />}
    </>
  );
}

// Глобус
function Globe({ sad }) {
  return (
    <>
      <Legs left={38} right={62} top={100} />
      <Arms y={72} left={10} right={90} />
      <circle cx="50" cy="58" r="43" fill="#1f8fe0" />
      <g className={styles.land} fill="#3fbf6f">
        <path d="M18 34q12-14 26-12 4 8-6 12-2 8-12 8-6 0-8-8z" />
        <path d="M64 22q16 4 20 18-10 6-14-2-10-4-6-16z" />
        <path d="M14 72q12-2 16 8 0 8-5 8-10-8-11-16z" />
        <path d="M68 78q10-8 17-3-4 12-14 17-8-4-3-14z" />
      </g>
      <path d="M50 15V6" stroke="#e39a12" strokeWidth="6" strokeLinecap="round" />
      <circle cx="50" cy="5" r="6" fill="#ffc83d" />
      <Eye x={37} y={54} r={11} sad={sad} />
      <Eye x={63} y={54} r={11} sad={sad} />
      <Mouth x={50} y={70} sad={sad} />
      {sad && <Tear x={27} y={60} />}
    </>
  );
}

// Копилка
function Pig({ sad }) {
  return (
    <>
      <circle className={styles.coin} cx="50" cy="14" r="12" fill="#ffc83d" stroke="#e39a12" strokeWidth="4" />
      <Legs left={30} right={70} top={98} />
      <Arms y={78} left={9} right={91} />
      <path d="M18 46L14 20l24 12zM82 46l4-26-24 12z" fill="#e8628a" />
      <ellipse cx="50" cy="68" rx="44" ry="41" fill="#ff9dbb" />
      <path d="M38 31h24" stroke="#b23a62" strokeWidth="5" strokeLinecap="round" />
      <Eye x={31} y={57} r={10} sad={sad} />
      <Eye x={69} y={57} r={10} sad={sad} />
      <ellipse cx="50" cy="70" rx="15" ry="11" fill="#e8628a" />
      <circle cx="45" cy="70" r="3" fill="#8f2a4c" />
      <circle cx="55" cy="70" r="3" fill="#8f2a4c" />
      <Mouth x={50} y={sad ? 82 : 85} sad={sad} />
      {sad && <Tear x={21} y={64} />}
    </>
  );
}

// Палитра
function Paint({ sad }) {
  return (
    <>
      <Legs left={32} right={56} top={104} />
      <Arms y={74} left={8} right={90} />
      <path d="M50 12C22 12 3 34 3 60s19 50 47 50c11 0 13-9 9-15-6-10 1-17 11-17h12c10 0 16-8 16-19C98 30 78 12 50 12z" fill="#fff1d6" stroke="#e0b878" strokeWidth="3" />
      <g className={styles.dots}>
        <circle cx="20" cy="41" r="7" fill="#e8452c" />
        <circle cx="38" cy="26" r="8" fill="#1f8fe0" />
        <circle cx="60" cy="25" r="8" fill="#37c77f" />
        <circle cx="80" cy="38" r="8" fill="#9a6cf5" />
      </g>
      <g className={styles.arm}>
        <path d="M104 62L112 22" stroke="#c98a52" strokeWidth="6" strokeLinecap="round" />
        <path d="M109 24q-2-14 6-20 5 12 1 21z" fill="#ffc83d" />
      </g>
      <Eye x={33} y={57} r={11} sad={sad} />
      <Eye x={59} y={57} r={11} sad={sad} />
      <Mouth x={45} y={72} sad={sad} />
      {sad && <Tear x={23} y={63} />}
    </>
  );
}

export const HEROES = {
  book: Book,
  calc: Calc,
  queen: Queen,
  robot: Robot,
  flask: Flask,
  atom: Atom,
  bulb: Bulb,
  globe: Globe,
  pig: Pig,
  paint: Paint,
};
