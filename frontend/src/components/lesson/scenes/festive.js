import { Cloud, Cube, Hill, range, Sky } from './parts';

// Буквы, числа, праздник, сцена, шахматы и код. Рисунки из макета design/lesson.html, поле 640 × 360

const DOTS = [
  [300, 50, '#1668e3'],
  [250, 120, '#ff5f7a'],
  [612, 40, '#1fb7a4'],
  [116, 150, '#1668e3'],
  [380, 200, '#ff5f7a'],
];
const RAINBOW = ['#ff5f5f', '#ffab3d', '#ffd93d', '#4fc978', '#3f9cf5', '#8d6bf2'];
const PAINT_CANS = [
  [16, '#ff5f5f'],
  [84, '#3f9cf5'],
  [560, '#ffd93d'],
];
const CONFETTI = ['#ffd34d', '#ff5f7a', '#37c77f', '#fff'];
const ROW_EDGES = [240, 258, 280, 306, 336, 372]; // ближние ряды доски выше дальних
const CODE_LINES = [
  [0, 110, '#ff7a59'],
  [18, 130, '#7ee7ff'],
  [18, 80, '#ffd34d'],
  [0, 60, '#ff7a59'],
  [0, 96, '#37c77f'],
];

// Доска уходит вдаль: каждая клетка — трапеция, верхний край короче нижнего
function ChessFloor() {
  return range(40).map((i) => {
    const row = Math.floor(i / 8);
    const column = i % 8;
    const getTopX = (k) => (column + k - 4) * (58 + row * 17) + 320;
    const getBottomX = (k) => (column + k - 4) * (75 + row * 17) + 320;
    return (
      <path
        key={i}
        d={`M${getTopX(0)} ${ROW_EDGES[row]}H${getTopX(1)}L${getBottomX(1)} ${ROW_EDGES[row + 1]}H${getBottomX(0)}z`}
        fill={(column + row) % 2 ? '#8a66e0' : '#fff'}
      />
    );
  });
}

function Curtain() {
  return (
    <>
      <path d="M0 0h96q8 150-36 292H0z" fill="#e0334f" />
      <path
        d="M30 0q10 150-8 292M62 0q12 150-18 292"
        stroke="#a81d38"
        strokeWidth="7"
        fill="none"
      />
    </>
  );
}

export function Letters() {
  return (
    <>
      <Sky top="#7fd0ff" bottom="#e2f6ff" />
      <Cloud x={60} y={60} />
      <Cloud x={330} y={44} scale={0.8} />
      <Hill y={270} height={50} color="#8bd992" />
      <Hill y={312} height={24} color="#5cc273" />
      <Cube x={34} y={206} text="A" color="#ff5f7a" size={76} angle={-7} />
      <Cube x={108} y={262} text="B" color="#ffb020" size={70} angle={5} />
      <Cube x={410} y={236} text="C" color="#7c5cf0" size={74} angle={6} />
      <Cube x={548} y={252} text="D" color="#1fb7a4" size={78} angle={-5} />
    </>
  );
}

export function Numbers() {
  return (
    <>
      <Sky top="#ffd65c" bottom="#fff1bd" />
      <Cube x={20} y={40} text="7" color="#ff7a59" size={70} angle={-9} />
      <Cube x={140} y={16} text="12" color="#1fb7a4" size={74} angle={7} />
      <Cube x={26} y={190} text="20" color="#7c5cf0" size={86} angle={6} />
      <Cube x={404} y={236} text="3" color="#1668e3" size={80} angle={-6} />
      <Cube x={556} y={226} text="16" color="#ff5f7a" size={76} angle={8} />
      {DOTS.map(([x, y, color], i) => (
        <circle key={i} cx={x} cy={y} r={7 + (i % 3) * 3} fill={color} />
      ))}
      <path d="M0 322h640v38H0z" fill="#f0a92e" />
    </>
  );
}

export function Rainbow() {
  return (
    <>
      <Sky top="#fff" bottom="#ffe9f3" />
      {RAINBOW.map((color, i) => (
        <path
          key={color}
          d={`M${20 + i * 25} 360a${300 - i * 25} ${300 - i * 25} 0 0 1 ${600 - i * 50} 0`}
          fill="none"
          stroke={color}
          strokeWidth="25"
        />
      ))}
      {PAINT_CANS.map(([x, color]) => (
        <g key={x}>
          <path d={`M${x} 300h62v56h-62z`} fill="#dfe7f2" />
          <ellipse cx={x + 31} cy="300" rx="31" ry="10" fill={color} />
          <path d={`M${x + 8} 302v22q6 9 12 0v-18z`} fill={color} />
        </g>
      ))}
    </>
  );
}

export function Finish() {
  return (
    <>
      <Sky top="#3f7ff0" bottom="#a9d1ff" />
      {range(34).map((i) => {
        const x = (i * 73) % 640;
        const y = (i * 47) % 220;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width="11"
            height="17"
            rx="3"
            transform={`rotate(${i * 40} ${x} ${y})`}
            fill={CONFETTI[i % 4]}
          />
        );
      })}
      <path d="M0 300h640v60H0z" fill="#0e479f" />
      <path d="M40 300v-60h110v60zM440 300v-40h180v40z" fill="#1668e3" />
      <path
        d="M70 170h50v22q0 28-25 30-25-2-25-30zM88 222h14v12H88zM76 232h38v10H76z"
        fill="#ffc83d"
      />
      <path
        d="M70 178H56q0 26 18 26M120 178h14q0 26-18 26"
        stroke="#ffc83d"
        strokeWidth="7"
        fill="none"
      />
    </>
  );
}

export function Chess() {
  return (
    <>
      <Sky top="#cdbcff" bottom="#f3edff" />
      <ChessFloor />
      <path
        d="M62 60h22v18h16V60h24v18h16V60h22v46l-16 13v88l20 34H40l20-34v-88L44 106V60z"
        transform="translate(-6 30)"
        fill="#fff"
        stroke="#16294d"
        strokeWidth="5"
        strokeLinejoin="round"
      />
    </>
  );
}

export function Stage() {
  return (
    <>
      <path d="M0 0h640v360H0z" fill="#3a1d63" />
      <path d="M150 0L60 300h220zM490 0L360 300h220z" fill="#ffe89a" opacity=".28" />
      <path d="M0 284h640v76H0z" fill="#b5784a" />
      <path d="M0 284h640v10H0z" fill="#d79a5e" />
      <ellipse cx="170" cy="318" rx="130" ry="20" fill="#ffe89a" opacity=".5" />
      <ellipse cx="470" cy="318" rx="130" ry="20" fill="#ffe89a" opacity=".5" />
      <Curtain />
      <g transform="translate(640 0) scale(-1 1)">
        <Curtain />
      </g>
      {range(8).map((i) => (
        <path key={i} d={`M${i * 80} 0h80v34q-40 34-80 0z`} fill={i % 2 ? '#e0334f' : '#c4233f'} />
      ))}
      <path d="M318 292v-96" stroke="#dfe7f2" strokeWidth="7" />
      <path d="M294 296h48" stroke="#dfe7f2" strokeWidth="9" strokeLinecap="round" />
      <rect x="304" y="160" width="28" height="44" rx="14" fill="#16294d" />
      <path d="M306 178h24" stroke="#8fa3c2" strokeWidth="4" />
    </>
  );
}

export function Code() {
  return (
    <>
      <Sky top="#16294d" bottom="#2b4a86" />
      <rect x="22" y="40" width="250" height="190" rx="16" fill="#0b1730" />
      <path d="M22 56q0-16 16-16h218q16 0 16 16v16H22z" fill="#3d5c98" />
      <circle cx="42" cy="56" r="6" fill="#ff5f5f" />
      <circle cx="62" cy="56" r="6" fill="#ffd34d" />
      <circle cx="82" cy="56" r="6" fill="#37c77f" />
      {CODE_LINES.map(([x, width, color], i) => (
        <rect key={i} x={42 + x} y={92 + i * 26} width={width} height="12" rx="6" fill={color} />
      ))}
      <path d="M0 306h640v54H0z" fill="#0b1730" />
    </>
  );
}
