import { range } from '../parts';

// Детали испанских сцен. Рисунки из макета design/lesson-spain.html.
// x, y — точка на земле, где стоит предмет, если не сказано другое

export const FIESTA = ['#e0334f', '#ffc83d', '#1668e3', '#37b36b'];

const ORANGES = [
  [-16, -74],
  [12, -84],
  [17, -58],
  [-6, -52],
  [0, -70],
];
const TILE = 32; // сторона плитки

// Ветряная мельница. angle — поворот крыльев
export function Windmill({ x, y, scale = 1, angle = 20 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-26 0l7-84h38l7 84z" fill="#fff" />
      <path d="M-24-82L0-112l24 30z" fill="#3b5d8f" />
      <path d="M-8 0v-26a8 8 0 0 1 16 0V0z" fill="#1668e3" />
      <circle cy="-50" r="6" fill="#8fd4ff" />
      <g transform={`translate(0 -84) rotate(${angle})`}>
        {range(4).map((i) => (
          <g key={i} transform={`rotate(${i * 90})`}>
            <path d="M-2 0h4v-62h-4z" fill="#7a4a28" />
            <path d="M2-14h15v-46H2z" fill="#ffe9c4" stroke="#b5784a" strokeWidth="2" />
          </g>
        ))}
        <circle r="5" fill="#7a4a28" />
      </g>
    </g>
  );
}

export function OrangeTree({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-5 0v-44H5V0z" fill="#8a5a34" />
      <circle cy="-66" r="35" fill="#2f9a57" />
      {ORANGES.map(([cx, cy]) => (
        <circle key={cx} cx={cx} cy={cy} r="7" fill="#ff9a2e" />
      ))}
    </g>
  );
}

export function Palm({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-6 0q8-60 0-112h10q8 56 4 112z" fill="#b5784a" />
      <g transform="translate(0 -112)">
        {[-70, -35, 0, 35, 70].map((angle) => (
          <path
            key={angle}
            transform={`rotate(${angle})`}
            d="M0 4q-14-34 0-66 14 32 0 66z"
            fill="#2f9a57"
          />
        ))}
        {[105, -105].map((angle) => (
          <path
            key={angle}
            transform={`rotate(${angle})`}
            d="M0 4q-12-28 0-54 12 26 0 54z"
            fill="#37a862"
          />
        ))}
      </g>
    </g>
  );
}

// Стена из плитки «асулехо». x, y — левый верхний угол
export function Tiles({ x, y, columns, rows }) {
  return range(columns * rows).map((i) => (
    <g
      key={i}
      transform={`translate(${x + (i % columns) * TILE} ${y + Math.floor(i / columns) * TILE})`}
    >
      <path d="M0 0h32v32H0z" fill="#fff" stroke="#b9d6f5" strokeWidth="1.5" />
      <path d="M16 3l13 13-13 13L3 16z" fill={i % 2 ? '#1668e3' : '#2aa5c9'} />
      <circle cx="16" cy="16" r="4.8" fill="#ffd34d" />
    </g>
  ));
}

// x, y — середина гитары
export function Guitar({ x, y, angle = 0, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <path d="M-5-112H5v78H-5z" fill="#5d3519" />
      <path d="M-9-128H9v20H-9z" fill="#3d2210" />
      <path
        d="M0-48c28 0 28 24 19 36 24 10 24 54-19 54s-43-44-19-54c-9-12-9-36 19-36z"
        fill="#e58a3a"
      />
      <circle cy="-8" r="11" fill="#3d2210" />
      <path d="M-14 22h28v6h-28z" fill="#3d2210" />
      <path d="M-2-110V24M2-110V24" stroke="#fff3d6" strokeWidth="1.2" />
    </g>
  );
}

// Раскрытый веер. x, y — его ручка
export function Fan({ x, y, scale = 1, color = '#e0334f' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {range(9).map((i) => (
        <path
          key={i}
          transform={`rotate(${i * 20 - 80})`}
          d="M0 0l-13-74q13-9 26 0z"
          fill={i % 2 ? '#ffc83d' : color}
        />
      ))}
      <circle r="8" fill="#5d3519" />
    </g>
  );
}

// Гирлянда из флажков на всю ширину: слева провисает вниз, справа поднимается вверх
export function Garland({ y, colors = FIESTA }) {
  return (
    <>
      <path d={`M0 ${y}q160 34 320 0t320 0`} stroke="#fff" strokeWidth="3" fill="none" />
      {range(16).map((i) => {
        const x = 14 + i * 40;
        // Округляем: у сервера и браузера последние знаки синуса могут отличаться
        const flagY = (y + 17 * Math.sin((Math.PI * x) / 320)).toFixed(2);
        return <path key={i} d={`M${x} ${flagY}h26v24l-13-8-13 8z`} fill={colors[i % 4]} />;
      })}
    </>
  );
}

// Ряд арок, step — расстояние между ними. x, y — левый нижний угол первой
export function Arches({ x, y, count, step, width, height, color }) {
  const radius = width / 2;
  const side = height - radius;
  return range(count).map((i) => (
    <path
      key={i}
      d={`M${x + i * step} ${y}v-${side}a${radius} ${radius} 0 0 1 ${width} 0v${side}z`}
      fill={color}
    />
  ));
}

// Белый дом с черепичной крышей. x, y — левый нижний угол
export function WhiteHouse({ x, y, width, height }) {
  const top = y - height;
  return (
    <>
      <path d={`M${x} ${y}h${width}v-${height}h-${width}z`} fill="#fff" />
      <path d={`M${x - 9} ${top}h${width + 18}v-15h-${width + 18}z`} fill="#d9683a" />
      <path d={`M${x - 9} ${top}q6 8 12 0t12 0`} fill="#b8522b" />
    </>
  );
}

// Горшок с цветами. x, y — левый верхний угол горшка
export function FlowerPot({ x, y, color = '#e0334f' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0h24l-4 20H4z" fill="#1668e3" />
      <circle cx="5" cy="-5" r="7" fill={color} />
      <circle cx="18" cy="-6" r="7" fill={color} />
      <circle cx="12" cy="-13" r="7" fill="#ff8fa3" />
      <path d="M2 1q10-8 20 0" stroke="#2f9a57" strokeWidth="5" fill="none" />
    </g>
  );
}
