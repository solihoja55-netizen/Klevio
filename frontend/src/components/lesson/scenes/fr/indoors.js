import { FlowerPot, Garland } from '../es/parts';
import { Cube, range, Room } from '../parts';
import { Baguette, Croissant, EiffelTower, FESTIVE, FLAG } from './parts';

// Франция в помещении. Рисунки из макета design/lesson-france.html, поле 640 × 360

// Багеты на полке: место и наклон
const BAGUETTES = [
  [40, -6],
  [76, 4],
  [112, -3],
  [148, 6],
  [184, -4],
];
const CROISSANTS = [
  [470, 206],
  [530, 206],
  [590, 206],
  [500, 180],
  [560, 180],
];
// Медные сковороды на кухне: место и радиус
const PANS = [
  [56, 24],
  [124, 18],
  [190, 21],
  [440, 20],
  [506, 25],
  [580, 18],
];

export function Numbers() {
  return (
    <>
      <path d="M0 0h640v360H0z" fill="#fff3dd" />
      {range(40).map((i) => {
        const row = Math.floor(i / 10);
        return (
          <path
            key={i}
            d={`M${(i % 10) * 66 - (row % 2) * 33} ${row * 30}h62v26h-62z`}
            fill="#fff"
            stroke="#e7ddc8"
            strokeWidth="2"
          />
        );
      })}
      <path d="M0 120h640v12H0z" fill="#1668e3" />
      <path d="M0 290h640v70H0z" fill="#b5784a" />
      <path d="M0 290h640v10H0z" fill="#8a5230" />
      <Cube x={26} y={172} text="1" color="#1668e3" size={84} angle={-6} />
      <Cube x={306} y={198} text="2" color="#8d6bf2" size={72} angle={6} />
      <Cube x={540} y={178} text="3" color="#e0334f" size={76} angle={-5} />
      <Croissant x={212} y={274} scale={0.9} />
      <Croissant x={452} y={278} scale={0.9} />
    </>
  );
}

// Комната с видом на башню
export function MyRoom() {
  return (
    <>
      <Room wall="#eaf1ff" floor="#c08a5a" />
      {range(11).map((i) => (
        <path key={i} d={`M${i * 64} 0h30v270h-30z`} fill="#dfe9fb" />
      ))}
      <rect x="40" y="30" width="150" height="178" rx="8" fill="#fff" />
      <path d="M50 40h130v158H50z" fill="#9edcff" />
      <EiffelTower x={116} y={196} scale={0.52} />
      <path d="M115 40v158M50 118h130" stroke="#fff" strokeWidth="6" />
      <path d="M20 30h24v178H20zM186 30h24v178h-24z" fill="#1668e3" />
      {range(11).map((i) => (
        <path
          key={i}
          d={`M24 ${44 + i * 14}h16M190 ${44 + i * 14}h16`}
          stroke="#0f4db0"
          strokeWidth="4"
        />
      ))}
      <FlowerPot x={60} y={186} color="#8d6bf2" />
      <FlowerPot x={140} y={186} />
      <path d="M496 270v-60q0-34 34-34h64q34 0 34 34v60z" fill="#e0334f" />
      <path
        d="M484 274v-40q0-14 14-14t14 14v10h100v-10q0-14 14-14t14 14v40z"
        fill="#c4233f"
      />
      <path d="M498 274h10v16h-10zM616 274h10v16h-10z" fill="#5d3519" />
    </>
  );
}

// Булочная
export function Bakery() {
  return (
    <>
      <Room wall="#ffeccb" floor="#c98d55" />
      <path d="M0 0h640v66H0z" fill="#1c4f9c" />
      <text x="158" y="44" textAnchor="middle" fontWeight="900" fontSize="25" fill="#ffe9a8">
        BOULANGERIE
      </text>
      {range(11).map((i) => (
        <path key={i} d={`M${i * 60 - 10} 66h60v32q-30 26-60 0z`} fill={FLAG[i % 3]} />
      ))}
      <path d="M14 222h200v12H14zM440 222h190v12H440z" fill="#8a5230" />
      {BAGUETTES.map(([x, angle]) => (
        <Baguette key={x} x={x} y={168} angle={angle} scale={0.84} />
      ))}
      {CROISSANTS.map(([x, y]) => (
        <Croissant key={x} x={x} y={y} scale={0.86} />
      ))}
      <path d="M0 296h640v64H0z" fill="#8a5230" />
      <path d="M0 296h640v9H0z" fill="#b5784a" />
    </>
  );
}

export function Kitchen() {
  return (
    <>
      <path d="M0 0h640v236H0z" fill="#fff5e2" />
      {range(60).map((i) => {
        const row = Math.floor(i / 20);
        return (
          <path
            key={i}
            d={`M${(i % 20) * 32} ${140 + row * 32}h32v32h-32z`}
            fill={(i + row) % 2 ? '#fff' : '#cfe2fb'}
          />
        );
      })}
      <path d="M0 34h640v8H0z" fill="#8a5230" />
      {PANS.map(([x, radius]) => (
        <g key={x}>
          <path d={`M${x - 3} 42h6v22h-6z`} fill="#5d3519" />
          <circle cx={x} cy={64 + radius} r={radius} fill="#d9773f" />
          <circle cx={x} cy={64 + radius} r={radius - 6} fill="#eb9a63" />
        </g>
      ))}
      <path d="M0 236h640v15H0z" fill="#fff" />
      <path d="M0 251h640v109H0z" fill="#2f5fae" />
      <path d="M40 264h120v84H40zM480 264h120v84H480z" fill="#2850a0" />
      <Baguette x={54} y={180} angle={14} scale={0.86} />
      <Baguette x={90} y={180} angle={4} scale={0.9} />
      <path d="M34 236v-44h78l-8 44z" fill="#c98d55" />
      {/* Сыр */}
      <path d="M478 236v-30l104-24v54z" fill="#ffd34d" />
      <path d="M478 206l104-24 14 24z" fill="#ffe48a" />
      <g fill="#e5ae1f">
        <circle cx="506" cy="222" r="7" />
        <circle cx="548" cy="214" r="9" />
        <circle cx="530" cy="229" r="5" />
      </g>
    </>
  );
}

export function Calendar() {
  return (
    <>
      <Room wall="#eef4ff" floor="#b5784a" />
      <Garland y={16} colors={FESTIVE} />
      <rect x="22" y="76" width="206" height="180" rx="18" fill="#fff" />
      <path d="M22 94q0-18 18-18h170q18 0 18 18v28H22z" fill="#1668e3" />
      <path d="M70 62v28M180 62v28" stroke="#16294d" strokeWidth="10" strokeLinecap="round" />
      <text x="134" y="113" textAnchor="middle" fontWeight="900" fontSize="23" fill="#fff">
        VENDREDI
      </text>
      {range(15).map((i) => (
        <rect
          key={i}
          x={39 + (i % 5) * 36}
          y={134 + Math.floor(i / 5) * 37}
          width="28"
          height="28"
          rx="7"
          fill={i === 9 ? '#e0334f' : '#e3edff'}
        />
      ))}
      <EiffelTower x={552} y={262} scale={0.62} />
      <path d="M300 292h70l-8 22h-54z" fill="#fff" />
      <path d="M370 296q16 0 12 14h-14" stroke="#fff" strokeWidth="5" fill="none" />
      <Croissant x={424} y={300} scale={0.9} />
    </>
  );
}
