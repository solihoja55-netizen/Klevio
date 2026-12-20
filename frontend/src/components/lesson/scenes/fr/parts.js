import { range } from '../parts';

// Детали французских сцен. Рисунки из макета design/lesson-france.html.
// x, y — точка на земле, где стоит предмет, если не сказано другое

export const FLAG = ['#1668e3', '#fff', '#e0334f'];
export const FESTIVE = ['#1668e3', '#fff', '#e0334f', '#ffc83d'];

// Эйфелева башня
export function EiffelTower({ x = 0, y = 0, scale = 1, color = '#7a6a86' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color}>
      <path d="M-4-250h8l3 70h-14zM-7-182h14l10 68h-34zM-17-116h34l14 56h-62z" />
      <path d="M-33-62h66l34 62H41Q30-34 0-34T-41 0h-26z" />
      <path d="M-22-120h44v8h-44zM-38-66h76v9h-76zM-11-186h22v7h-22z" fill="#5c4e69" />
      <path
        d="M-10-108l20 40M10-108l-20 40M-30-50l-16 44M30-50l16 44"
        stroke="#a99ab6"
        strokeWidth="4"
        fill="none"
      />
      <circle cy="-252" r="5" fill="#ffd34d" />
    </g>
  );
}

// Парижский дом с серой крышей. Окон столько, сколько поместится. x, y — левый нижний угол
export function ParisHouse({ x, y, width, height, color = '#f5e2c0' }) {
  const top = y - height;
  const columns = Math.max(1, Math.floor((width - 10) / 30));
  const rows = Math.floor((height - 38) / 42);
  const left = x + (width - columns * 30) / 2 + 6;

  return (
    <>
      <path d={`M${x} ${y}h${width}v-${height}h-${width}z`} fill={color} />
      <path d={`M${x - 4} ${top}h${width + 8}l-12-36H${x + 8}z`} fill="#5b7396" />
      <path d={`M${x - 6} ${top}h${width + 12}v7h-${width + 12}z`} fill="#d9c094" />
      {range(columns).map((i) => (
        <g key={i} transform={`translate(${left + i * 30} ${top})`}>
          <path d="M2-8v-14a7 7 0 0 1 14 0v14z" fill="#ffe9a8" />
          {range(rows).map((row) => (
            <g key={row} transform={`translate(0 ${row * 42})`}>
              <path d="M0 14h18v26H0z" fill="#7fa9d6" />
              <path d="M-3 36h24v5H-3z" fill="#3a4660" />
            </g>
          ))}
        </g>
      ))}
    </>
  );
}

// Грядки лаванды, которые расходятся к зрителю. y — где они начинаются
export function LavenderField({ y }) {
  return range(7).map((i) => {
    const far = 320 + (i - 3) * 26;
    const near = 320 + (i - 3) * 150;
    return (
      <path
        key={i}
        d={`M${far - 7} ${y}h14L${near + 44} 360h-88z`}
        fill={i % 2 ? '#9a7be0' : '#8264cc'}
      />
    );
  });
}

// x, y — середина багета
export function Baguette({ x, y, angle = 0, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <rect x="-13" y="-62" width="26" height="124" rx="13" fill="#e0a04e" />
      <path
        d="M-8-38l16 10M-8-12l16 10M-8 14l16 10M-8 38l14 8"
        stroke="#fbe0ae"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </g>
  );
}

// x, y — середина круассана
export function Croissant({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M-30 12Q-32-20 0-22T30 12Q24 18 18 8 12-4 0-4T-18 8Q-24 18-30 12z"
        fill="#e59a3c"
      />
      <path
        d="M-19-8l8 10M-6-19l2 15M8-19l-3 15M20-8l-9 9"
        stroke="#b9701f"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </g>
  );
}

// Воздушный шар. x, y — середина
export function Balloon({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M0-50c34 0 46 24 46 44 0 26-30 42-36 54h-20c-6-12-36-28-36-54 0-20 12-44 46-44z"
        fill="#fff"
      />
      <path d="M0-50c-34 0-46 24-46 44 0 26 30 42 36 54h3Q-26-4 0-50z" fill="#1668e3" />
      <path d="M0-50c34 0 46 24 46 44 0 26-30 42-36 54h-3Q26-4 0-50z" fill="#e0334f" />
      <path d="M-9 48l2 12M9 48l-2 12" stroke="#7a4a28" strokeWidth="2" />
      <path d="M-10 60h20v13h-20z" fill="#b5784a" />
    </g>
  );
}

// Уличный фонарь
export function StreetLamp({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="#2d3850">
      <path d="M-3 0v-104h6V0zM-10 0h20v-8h-20z" />
      <path d="M-12-106h24l-4-28h-16z" fill="#ffe89a" />
      <path d="M-12-134h24l-12-12z" />
    </g>
  );
}

// Платан с подстриженной кроной
export function PlaneTree({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-5 0v-60H5V0z" fill="#8a6a4a" />
      <path d="M-30-60h60v-56q-30-24-60 0z" fill="#4fa565" />
    </g>
  );
}
