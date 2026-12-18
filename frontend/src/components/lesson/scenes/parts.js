import { useId } from 'react';

// Простые детали, из которых собраны сцены урока

// range(3) → [0, 1, 2]
export function range(count) {
  return Array.from({ length: count }, (item, i) => i);
}

export function Sky({ top, bottom }) {
  const id = useId(); // у каждой картинки на странице свой градиент
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <path d="M0 0h640v360H0z" fill={`url(#${id})`} />
    </>
  );
}

export function Room({ wall, floor }) {
  return (
    <>
      <path d="M0 0h640v270H0z" fill={wall} />
      <path d="M0 270h640v90H0z" fill={floor} />
      <path d="M0 262h640v10H0z" fill="#fff" opacity=".6" />
    </>
  );
}

export function Sun({ x, y, color = '#ffd34d', r = 40 }) {
  return (
    <g fill={color}>
      <circle cx={x} cy={y} r={r * 1.5} opacity=".28" />
      <circle cx={x} cy={y} r={r} />
    </g>
  );
}

export function Cloud({ x, y, scale = 1 }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M0 30a19 19 0 0 1 8-36 28 28 0 0 1 52-6 22 22 0 0 1 28 42z"
      fill="#fff"
      opacity=".92"
    />
  );
}

export function Hill({ y, height, color }) {
  return <path d={`M0 ${y}q160-${height} 330 0t310-${height / 3}V360H0z`} fill={color} />;
}

export function Tree({ x, y, scale = 1, color = '#37a862' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color}>
      <path d="M-6 0v-40H6V0z" fill="#9a6237" />
      <circle cy="-64" r="34" />
      <circle cx="-22" cy="-46" r="23" />
      <circle cx="22" cy="-46" r="23" />
      <circle cx="-9" cy="-73" r="14" fill="#fff" opacity=".2" />
    </g>
  );
}

// x, y — левый нижний угол
export function House({ x, y, width, height, wall, roof }) {
  return (
    <>
      <path d={`M${x} ${y}h${width}v-${height}h-${width}z`} fill={wall} />
      <path
        d={`M${x - 13} ${y - height}h${width + 26}l-${width / 2 + 13}-${height * 0.6}z`}
        fill={roof}
      />
      <path
        d={`M${x + width * 0.38} ${y}v-${height * 0.5}h${width * 0.24}v${height * 0.5}z`}
        fill="#7a4a28"
      />
    </>
  );
}

// Ряд одинаковых окон, step — расстояние между ними
export function Windows({ x, y, count, step, color = '#fff3b8', width = 20, height = 24 }) {
  return range(count).map((i) => (
    <rect key={i} x={x + i * step} y={y} width={width} height={height} rx="3" fill={color} />
  ));
}

// Кубик с буквой или числом
export function Cube({ x, y, text, color, size, angle }) {
  return (
    <g transform={`rotate(${angle} ${x + size / 2} ${y + size / 2})`}>
      <rect x={x} y={y + 7} width={size} height={size} rx="16" fill="#0003" />
      <rect x={x} y={y} width={size} height={size} rx="16" fill={color} />
      <text
        x={x + size / 2}
        y={y + size * 0.74}
        textAnchor="middle"
        fontWeight="900"
        fontSize={size * 0.64}
        fill="#fff"
      >
        {text}
      </text>
    </g>
  );
}
