import { Garland } from '../es/parts';
import { Cloud, range, Sky } from '../parts';
import { EiffelTower, FESTIVE, ParisHouse, StreetLamp } from './parts';

// Праздник, сцена и живопись. Рисунки из макета design/lesson-france.html, поле 640 × 360

// Салют: место и цвет
const FIREWORKS = [
  [96, 92, '#7cc6ff'],
  [214, 52, '#fff'],
  [350, 84, '#ff6f84'],
  [590, 70, '#ffd34d'],
];

// Художник рисует на Монмартре
export function Montmartre() {
  return (
    <>
      <Sky top="#ffd9c2" bottom="#fff3e0" />
      <Cloud x={60} y={30} scale={0.7} />
      <path d="M0 270q160-60 330-40t310-40v170H0z" fill="#e6c9a0" />
      <g transform="translate(548 196)">
        <path d="M-70 30V-18h140v48z" fill="#fff" />
        <path
          d="M-26-18v-30q26-44 52 0v30zM-64-18v-14q14-24 28 0v14zM36-18v-14q14-24 28 0v14z"
          fill="#fff"
          stroke="#d9d3e6"
          strokeWidth="3"
        />
        <path d="M-10 30V6a10 10 0 0 1 20 0v24z" fill="#8a78a8" />
        <path d="M-2-70h4v14h-4z" fill="#8a78a8" />
      </g>
      <ParisHouse x={0} y={300} width={96} height={96} color="#f3cfa6" />
      <path
        d="M170 330l34-190M284 330l-34-190M228 140v150"
        stroke="#8a5230"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path d="M150 122h150v112H150z" fill="#fff" stroke="#b5784a" strokeWidth="6" />
      <path d="M156 128h138v50H156z" fill="#7cc6ff" />
      <path d="M156 178q36-24 70 0t68-6v56H156z" fill="#8264cc" />
      <circle cx="266" cy="146" r="12" fill="#ffd34d" />
      <path d="M0 330h640v30H0z" fill="#cfa97a" />
    </>
  );
}

export function Finish() {
  return (
    <>
      <Sky top="#1b2466" bottom="#8a4f9e" />
      {FIREWORKS.map(([x, y, color]) =>
        range(12).map((i) => (
          <path
            key={`${x}-${i}`}
            transform={`rotate(${i * 30} ${x} ${y})`}
            d={`M${x - 2} ${y - 18}h4v-32h-4z`}
            fill={color}
          />
        )),
      )}
      <EiffelTower x={480} y={306} scale={1.05} color="#e9b84a" />
      <ParisHouse x={-10} y={306} width={120} height={84} color="#4b4684" />
      <ParisHouse x={560} y={306} width={100} height={76} color="#4b4684" />
      <path d="M0 304h640v56H0z" fill="#2c2a63" />
      <Garland y={6} colors={FESTIVE} />
    </>
  );
}

// Вечерняя улица с аккордеоном
export function Stage() {
  return (
    <>
      <path d="M0 0h640v360H0z" fill="#1d2a6b" />
      {range(9).map((i) => (
        <circle key={i} cx={30 + i * 72} cy={70 + (i % 3) * 26} r="3" fill="#ffe89a" />
      ))}
      <ParisHouse x={20} y={284} width={120} height={110} color="#39479a" />
      <ParisHouse x={500} y={284} width={130} height={96} color="#39479a" />
      <path d="M0 284h640v76H0z" fill="#8a5230" />
      <path d="M0 284h640v10H0z" fill="#c98d55" />
      <StreetLamp x={196} y={290} scale={1.2} />
      <StreetLamp x={466} y={290} scale={1.2} />
      <path d="M300 292l20-70 20 70" stroke="#2d3850" strokeWidth="6" fill="none" />
      <rect x="262" y="188" width="116" height="42" rx="10" fill="#e0334f" />
      {range(8).map((i) => (
        <path key={i} d={`M${278 + i * 12} 190v38`} stroke="#b81e3a" strokeWidth="5" />
      ))}
      <path d="M252 182h20v54h-20zM368 182h20v54h-20z" fill="#fff" />
    </>
  );
}
