import { Cube, range, Room } from '../parts';
import { Fan, FlowerPot, Garland, Guitar, Tiles } from './parts';

// Испания в помещении. Рисунки из макета design/lesson-spain.html, поле 640 × 360

// Прилавки рынка: место и цвет фруктов
const STALLS = [
  [28, '#ff9a2e'],
  [470, '#e0334f'],
];
// Овощи в паэлье
const PAELLA = [
  [478, 210, '#e0334f'],
  [510, 204, '#37b36b'],
  [540, 216, '#e0334f'],
  [566, 206, '#37b36b'],
  [590, 212, '#ff9a2e'],
  [520, 219, '#ff9a2e'],
];

// Ящик и девять фруктов: пять внизу, четыре сверху
function Stall({ x, color }) {
  return (
    <>
      <path d={`M${x} 214h144l-14 48H${x + 14}z`} fill="#a8673a" />
      {range(9).map((i) => {
        const isTop = i > 4;
        return (
          <circle
            key={i}
            cx={x + 22 + (i % 5) * 25 + (isTop ? 12 : 0)}
            cy={isTop ? 188 : 208}
            r="14"
            fill={color}
          />
        );
      })}
    </>
  );
}

// На крючках под полкой висят перцы и сковородки
function Pepper({ x }) {
  return (
    <>
      <path d={`M${x - 3} 38h6v12h-6z`} fill="#5d3519" />
      <path d={`M${x} 48q-16 16-9 40h18q7-24-9-40z`} fill="#e0334f" />
    </>
  );
}

function Pan({ x }) {
  return (
    <>
      <circle cx={x} cy="70" r="20" fill="#c8703e" />
      <path d={`M${x - 3} 38h6v16h-6z`} fill="#5d3519" />
    </>
  );
}

export function Numbers() {
  return (
    <>
      <path d="M0 0h640v360H0z" fill="#fff6e3" />
      <Tiles x={0} y={0} columns={20} rows={4} />
      <path d="M0 128h640v10H0z" fill="#1668e3" />
      <path d="M0 296h640v64H0z" fill="#d9683a" />
      <path d="M0 296h640v9H0z" fill="#b8522b" />
      <Cube x={26} y={170} text="1" color="#e0334f" size={84} angle={-6} />
      <Cube x={310} y={196} text="2" color="#1668e3" size={72} angle={6} />
      <Cube x={540} y={178} text="3" color="#37b36b" size={76} angle={-5} />
    </>
  );
}

export function MyRoom() {
  return (
    <>
      <Room wall="#fff2d8" floor="#c8703e" />
      <Tiles x={0} y={198} columns={20} rows={2} />
      <rect x="34" y="34" width="132" height="140" rx="66" fill="#fff" />
      <path d="M46 174v-74a54 54 0 0 1 108 0v74z" fill="#79c9ff" />
      <path d="M46 174q54-46 108 0z" fill="#e9c46a" />
      <path d="M100 46v128M46 120h108" stroke="#fff" strokeWidth="6" />
      <FlowerPot x={50} y={154} />
      <FlowerPot x={120} y={154} color="#ff9a2e" />
      <Guitar x={560} y={234} angle={10} scale={1.25} />
      <Fan x={320} y={104} scale={0.8} />
    </>
  );
}

export function Market() {
  return (
    <>
      <Room wall="#ffeecb" floor="#d99a5c" />
      <path d="M20 104h600v30H20z" fill="#fff" />
      {range(10).map((i) => (
        <path
          key={i}
          d={`M${20 + i * 60} 56h60v60q-30 32-60 0z`}
          fill={i % 2 ? '#ffc83d' : '#e0334f'}
        />
      ))}
      <rect x="40" y="10" width="210" height="46" rx="10" fill="#1668e3" />
      <text x="145" y="43" textAnchor="middle" fontWeight="900" fontSize="30" fill="#fff">
        MERCADO
      </text>
      {STALLS.map(([x, color]) => (
        <Stall key={x} x={x} color={color} />
      ))}
      <path d="M0 300h640v60H0z" fill="#8a5230" />
      <path d="M0 300h640v9H0z" fill="#b5784a" />
    </>
  );
}

export function Kitchen() {
  return (
    <>
      <path d="M0 0h640v236H0z" fill="#fff6e3" />
      <Tiles x={0} y={108} columns={20} rows={4} />
      <path d="M0 30h640v9H0z" fill="#a8673a" />
      <Pepper x={60} />
      <Pan x={120} />
      <Pepper x={180} />
      <Pan x={430} />
      <Pepper x={500} />
      <Pan x={570} />
      <path d="M0 236h640v16H0z" fill="#a8673a" />
      <path d="M0 252h640v108H0z" fill="#d9683a" />
      <ellipse cx="528" cy="218" rx="96" ry="23" fill="#2b2f3a" />
      <ellipse cx="528" cy="212" rx="84" ry="17" fill="#ffc83d" />
      {PAELLA.map(([x, y, color]) => (
        <ellipse key={x} cx={x} cy={y} rx="10" ry="4" fill={color} />
      ))}
      <path d="M424 214h22v9h-22zM610 214h22v9h-22z" fill="#2b2f3a" />
      <path d="M60 236v-40q0-22 22-22t22 22v40z" fill="#1668e3" />
      <path d="M104 190q20 2 14 24t-14 12" stroke="#1668e3" strokeWidth="7" fill="none" />
    </>
  );
}

export function Calendar() {
  return (
    <>
      <Room wall="#fff0d2" floor="#d9683a" />
      <Garland y={16} />
      <rect x="22" y="76" width="206" height="180" rx="18" fill="#fff" />
      <path d="M22 94q0-18 18-18h170q18 0 18 18v28H22z" fill="#e0334f" />
      <path d="M70 62v28M180 62v28" stroke="#16294d" strokeWidth="10" strokeLinecap="round" />
      <text x="125" y="113" textAnchor="middle" fontWeight="900" fontSize="24" fill="#fff">
        VIERNES
      </text>
      {range(15).map((i) => (
        <rect
          key={i}
          x={39 + (i % 5) * 36}
          y={134 + Math.floor(i / 5) * 37}
          width="28"
          height="28"
          rx="7"
          fill={i === 9 ? '#ffc83d' : '#ffe9e0'}
        />
      ))}
      <Fan x={540} y={226} scale={1.25} />
      <Guitar x={330} y={236} angle={-8} scale={0.95} />
    </>
  );
}
