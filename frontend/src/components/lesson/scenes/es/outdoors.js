import { Cloud, Cube, Hill, range, Sky, Sun, Windows } from '../parts';
import { Arches, FlowerPot, OrangeTree, Palm, WhiteHouse, Windmill } from './parts';

// Испания на улице. Рисунки из макета design/lesson-spain.html, поле 640 × 360

// Башни собора: место и высота
const TOWERS = [
  [214, 120],
  [262, 74],
  [330, 66],
  [382, 118],
];
const MOSAIC = ['#1668e3', '#ffc83d', '#37b36b', '#e0334f', '#2aa5c9'];

// Башня с окошками и цветным шаром наверху
function Tower({ x, top, wall, ball }) {
  return (
    <>
      <path d={`M${x} 296V${top + 64}q0-40 21-64 21 24 21 64V296z`} fill={wall} />
      <circle cx={x + 21} cy={top - 5} r="8" fill={ball} />
      {range(4).map((i) => (
        <path
          key={i}
          d={`M${x + 14} ${top + 84 + i * 26}h5v14h-5zM${x + 24} ${top + 84 + i * 26}h5v14h-5z`}
          fill="#8f5a2c"
        />
      ))}
    </>
  );
}

// Окно со ставнями и двумя горшками
function Balcony({ x, y }) {
  return (
    <>
      <path d={`M${x} ${y}h54v60h-54z`} fill="#1668e3" />
      <path d={`M${x + 6} ${y + 6}h42v48h-42z`} fill="#8fd4ff" />
      <path d={`M${x - 6} ${y + 62}h66v8h-66z`} fill="#5d3519" />
      <FlowerPot x={x - 2} y={y + 46} />
      <FlowerPot x={x + 30} y={y + 46} color="#ff9a2e" />
    </>
  );
}

export function Letters() {
  return (
    <>
      <Sky top="#57b4ff" bottom="#ffeec7" />
      <Sun x={82} y={64} r={34} />
      <Cloud x={420} y={34} scale={0.8} />
      <Hill y={262} height={44} color="#e9c46a" />
      <Windmill x={560} y={262} scale={0.8} angle={30} />
      <Windmill x={250} y={256} scale={0.55} angle={12} />
      <Hill y={304} height={18} color="#d9a441" />
      <Cube x={26} y={222} text="Ñ" color="#e0334f" size={78} angle={-8} />
      <Cube x={330} y={256} text="¿" color="#1668e3" size={66} angle={7} />
      <Cube x={548} y={268} text="¡" color="#ff9a2e" size={64} angle={-6} />
    </>
  );
}

export function Morning() {
  return (
    <>
      <Sky top="#ffb25e" bottom="#fff0c2" />
      <Sun x={320} y={200} color="#fff0a0" r={62} />
      <Cloud x={60} y={40} scale={0.8} />
      <Hill y={250} height={50} color="#e7b84f" />
      <Windmill x={96} y={266} scale={1.15} angle={18} />
      <Windmill x={250} y={246} scale={0.7} angle={40} />
      <Windmill x={540} y={262} scale={1.25} angle={8} />
      <Hill y={312} height={22} color="#c99232" />
      {[40, 190, 400, 470, 610].map((x) => (
        <path key={x} d={`M${x} 342q-9-18 0-34 9 16 0 34z`} fill="#6f9a3a" />
      ))}
    </>
  );
}

export function School() {
  return (
    <>
      <Sky top="#5db6ff" bottom="#f3fbff" />
      <Sun x={586} y={60} r={32} />
      <Cloud x={60} y={36} scale={0.8} />
      <path d="M0 286h640v74H0z" fill="#f0cf96" />
      <WhiteHouse x={70} y={290} width={500} height={132} />
      <Arches x={92} y={290} count={7} step={68} width={48} height={92} color="#ffe1a8" />
      <Arches x={98} y={290} count={7} step={68} width={36} height={84} color="#b5784a" />
      <path d="M276 158h88v-60h-88z" fill="#fff" />
      <path d="M266 98h108l-54-36z" fill="#d9683a" />
      <path d="M302 142v-18a18 18 0 0 1 36 0v18z" fill="#f5c542" />
      <path d="M312 138h16l-3-17h-10z" fill="#b5784a" />
      <OrangeTree x={34} y={318} />
      <OrangeTree x={606} y={318} scale={1.05} />
    </>
  );
}

export function City() {
  return (
    <>
      <Sky top="#6fc3ff" bottom="#ffe3bd" />
      <Sun x={76} y={66} color="#fff0a0" r={34} />
      <Cloud x={440} y={40} scale={0.7} />
      <path
        d="M0 296v-62h70v-30h60v50h50v42zM470 296v-78h62v-28h64v46h44v60z"
        fill="#f0b98a"
      />
      <Windows x={16} y={248} count={3} step={18} color="#fff0cf" width={9} height={13} />
      <Windows x={486} y={232} count={2} step={18} color="#fff0cf" width={9} height={13} />
      <Windows x={546} y={206} count={2} step={20} color="#fff0cf" width={9} height={13} />
      {TOWERS.map(([x, top], i) => (
        <Tower
          key={x}
          x={x}
          top={top}
          wall={i % 2 ? '#d9a066' : '#e8b57c'}
          ball={i % 2 ? '#e0334f' : '#ffc83d'}
        />
      ))}
      <path d="M236 296v-60q84-62 168 0v60z" fill="#f3ca94" />
      <circle cx="320" cy="238" r="17" fill="#2aa5c9" />
      <path d="M302 296v-24a18 18 0 0 1 36 0v24z" fill="#8f5a2c" />
      <path d="M0 294h640v66H0z" fill="#e6c48f" />
      <Palm x={148} y={318} scale={0.9} />
      <Palm x={500} y={322} scale={0.95} />
    </>
  );
}

export function Home() {
  return (
    <>
      <Sky top="#4fb0ff" bottom="#eafaff" />
      <Sun x={74} y={60} />
      <Cloud x={450} y={36} scale={0.8} />
      <Hill y={256} height={38} color="#cfd889" />
      <WhiteHouse x={150} y={306} width={330} height={150} />
      <Arches x={290} y={306} count={1} step={0} width={54} height={92} color="#1668e3" />
      <Balcony x={184} y={186} />
      <Balcony x={390} y={186} />
      <OrangeTree x={70} y={322} scale={1.15} />
      <OrangeTree x={574} y={322} scale={1.15} />
      <Hill y={316} height={10} color="#e6c48f" />
    </>
  );
}

// Парк с волнистой скамейкой из мозаики
export function Park() {
  return (
    <>
      <Sky top="#63bdff" bottom="#f2fcff" />
      <Sun x={580} y={60} r={32} />
      <Cloud x={250} y={30} scale={0.8} />
      <Hill y={246} height={40} color="#9fce7a" />
      <Palm x={70} y={296} scale={1.35} />
      <Palm x={596} y={300} scale={1.2} />
      <Palm x={186} y={276} scale={0.75} />
      <path
        d="M0 306v-44q40-28 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0v44z"
        fill="#fff"
      />
      {range(64).map((i) => {
        const x = 4 + (i % 32) * 20;
        const y = 268 + Math.floor(i / 32) * 18;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width="13"
            height="13"
            rx="3"
            transform={`rotate(${((i * 23) % 40) - 20} ${x + 6} ${y + 6})`}
            fill={MOSAIC[(i * 3) % 5]}
          />
        );
      })}
      <path d="M0 304h640v56H0z" fill="#e6c48f" />
    </>
  );
}

export function Sea() {
  return (
    <>
      <Sky top="#4db2ff" bottom="#d8f5ff" />
      <Sun x={84} y={64} />
      <Cloud x={420} y={34} scale={0.9} />
      <path d="M0 206h640v154H0z" fill="#1f9ed6" />
      <path
        d="M0 232q40-12 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0"
        stroke="#bfeaff"
        strokeWidth="5"
        fill="none"
      />
      <path d="M400 220q60-60 240-74v86z" fill="#d8b06a" />
      <WhiteHouse x={470} y={192} width={40} height={34} />
      <WhiteHouse x={516} y={180} width={44} height={44} />
      <WhiteHouse x={566} y={170} width={52} height={52} />
      <path d="M150 214h92l-16 22h-62z" fill="#e0334f" />
      <path d="M194 210v-82l46 72zM188 210v-70l-34 62z" fill="#fff" />
      <path d="M0 306q160-34 330 0t310-8v62H0z" fill="#f6d596" />
      <Palm x={40} y={330} scale={1.2} />
    </>
  );
}
