import { range, Sky, Windows } from '../parts';
import { Arches, Fan, FIESTA, Garland, Guitar, OrangeTree, WhiteHouse } from './parts';

// Краски, праздник и сцена. Рисунки из макета design/lesson-spain.html, поле 640 × 360

const MOSAIC = ['#e0334f', '#ffc83d', '#1668e3', '#37b36b', '#ff9a2e', '#2aa5c9', '#8d6bf2'];
const FIREWORKS = [
  [110, 90, '#ffd34d'],
  [330, 60, '#ff6f91'],
  [540, 100, '#7ee7ff'],
];

// Осколок мозаики. Числа подобраны так, чтобы соседние осколки были разной формы
function getShard(i) {
  const x = (i % 12) * 54 - 2;
  const y = Math.floor(i / 12) * 50 + 1;
  const top = `${40 - (i % 3) * 4} ${(i % 4) * -2}`;
  const right = `${4 + (i % 2) * 3} ${38 - (i % 3) * 3}`;
  const bottom = `${(i % 4) * 4 - 38} ${4 + (i % 3)}`;
  return `M${x} ${y}l${top} ${right} ${bottom}z`;
}

export function Mosaic() {
  return (
    <>
      <Sky top="#eaf7ff" bottom="#fff3d9" />
      {range(60).map((i) => (
        <path
          key={i}
          d={getShard(i)}
          fill={MOSAIC[(i * 5 + Math.floor(i / 12) * 3) % 7]}
          opacity=".88"
        />
      ))}
      <path d="M0 300q40-44 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0V360H0z" fill="#fff" />
      {range(26).map((i) => (
        <circle key={i} cx={12 + i * 25} cy={326 + (i % 3) * 10} r="9" fill={FIESTA[i % 4]} />
      ))}
    </>
  );
}

export function Finish() {
  return (
    <>
      <Sky top="#3a2a86" bottom="#ff8a5c" />
      {FIREWORKS.map(([x, y, color]) => (
        <g key={x} transform={`translate(${x} ${y})`} fill={color}>
          {range(12).map((i) => (
            <path key={i} transform={`rotate(${i * 30})`} d="M-2-20h4v-34h-4z" />
          ))}
        </g>
      ))}
      <Garland y={8} />
      <path d="M0 304h640v56H0z" fill="#7a2f4f" />
      <WhiteHouse x={20} y={304} width={104} height={86} />
      <WhiteHouse x={506} y={304} width={118} height={104} />
      <Windows x={40} y={240} count={2} step={38} color="#ffd98a" width={22} height={30} />
      <Windows x={528} y={226} count={2} step={42} color="#ffd98a" width={24} height={32} />
      <OrangeTree x={300} y={316} scale={1.1} />
    </>
  );
}

export function Stage() {
  return (
    <>
      <path d="M0 0h640v360H0z" fill="#5a1730" />
      <Arches x={40} y={284} count={4} step={150} width={110} height={190} color="#7d2440" />
      <path d="M0 284h640v76H0z" fill="#a8673a" />
      <path d="M0 284h640v10H0z" fill="#d79a5e" />
      <Garland y={10} />
      <Guitar x={318} y={262} angle={-10} scale={1.2} />
      <Fan x={96} y={236} />
      <Fan x={548} y={236} color="#ff9a2e" />
    </>
  );
}
