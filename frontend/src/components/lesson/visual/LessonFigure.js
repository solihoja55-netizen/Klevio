import styles from './LessonFigure.module.css';

// Рисунок к уроку математики. Вид рисунка приходит из урока: visual.figure.type
// Проверка данных: lessonFigureValidator.js в бэкенде

const VIEWS = {
  fractions: Fractions,
  grid: Grid,
  line: NumberLine,
  column: Column,
  places: Places,
  chips: Chips,
  road: Road,
  geometry: Geometry,
  graph: Graph,
};

// label — готовое описание рисунка для тех, кто его не видит
export function LessonFigure({ figure, label }) {
  const View = VIEWS[figure?.type];
  if (!View) {
    return null;
  }
  return (
    <figure className={styles.figure} role="img" aria-label={label} dir="ltr">
      <View {...figure} />
    </figure>
  );
}

const range = (count) => Array.from({ length: count }, (_, i) => i);
const show = (number) => String(number).replace('.', ',').replace('-', '−');

// Дроби: каждая строка это одна дробь. 7 четвертей займут две полоски
function Fractions({ items }) {
  return items.map(({ parts, filled }, i) => (
    <div key={i} className={styles.fraction}>
      <span className={styles.number}>
        <span>{filled}</span>
        <span>{parts}</span>
      </span>
      <span className={styles.bars}>
        {range(Math.max(1, Math.ceil(filled / parts))).map((bar) => (
          <span key={bar} className={styles.bar}>
            {range(parts).map((part) => (
              <span key={part} className={bar * parts + part < filled ? styles.filled : styles.empty} />
            ))}
          </span>
        ))}
      </span>
    </div>
  ));
}

// Клетки: умножение, остаток, проценты
function Grid({ rows, cols, filled }) {
  return (
    <div
      className={`${styles.grid} ${cols > 8 ? styles.small : ''}`}
      style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, maxWidth: cols * 44 }}
    >
      {range(rows * cols).map((i) => (
        <span key={i} className={i < filled ? styles.filled : styles.empty} />
      ))}
    </div>
  );
}

// Числовая прямая. from и to рисуют прыжок, points ставит точки
function NumberLine({ min, max, from, to, points = [] }) {
  const x = (value) => 24 + ((value - min) / (max - min)) * 552;
  const steps = max - min;
  const step = steps > 20 ? 4 : steps > 12 ? 2 : 1;
  const hasJump = from !== undefined && to !== undefined;
  const middle = hasJump ? (x(from) + x(to)) / 2 : 0;
  const side = hasJump && to < from ? 1 : -1;
  return (
    <svg viewBox="0 0 600 130" className={styles.svg}>
      <line x1="6" x2="594" y1="85" y2="85" className={styles.axis} />
      {range(Math.floor(steps / step) + 1).map((i) => {
        const value = min + i * step;
        return (
          <g key={value}>
            <line x1={x(value)} x2={x(value)} y1="77" y2="93" className={styles.axis} />
            <text x={x(value)} y="120" className={styles.text}>
              {show(value)}
            </text>
          </g>
        );
      })}
      {hasJump && (
        <>
          <path d={`M${x(from)} 76Q${middle} 2 ${x(to)} 74`} className={styles.jump} />
          <path
            d={`M${x(to)} 76l${side * 4} -17M${x(to)} 76l${side * 17} -7`}
            className={styles.jump}
          />
        </>
      )}
      {[...points.map((point) => point.at), ...(hasJump ? [from, to] : [])].map((at, i) => (
        <circle key={i} cx={x(at)} cy="85" r="9" className={styles.dot} />
      ))}
    </svg>
  );
}

// Счёт столбиком. Запятые стоят друг под другом
function Column({ sign, rows, result }) {
  const tail = (text) => (text.includes(',') ? text.length - text.indexOf(',') : 0);
  const right = Math.max(...[...rows, result].map(tail));
  const line = (text) => text + '\u2007'.repeat(right - tail(text));
  return (
    <div className={styles.column}>
      {rows.map((row, i) => (
        <span key={i}>
          {i === rows.length - 1 && <b>{sign}</b>}
          {line(row)}
        </span>
      ))}
      <span className={styles.result}>{line(result)}</span>
    </div>
  );
}

// Разряды: каждая цифра в своей клетке, под ней её цена
function Places({ number }) {
  return (
    <div className={styles.places}>
      {[...number].map((digit, i) => (
        <span key={i}>
          <b>{digit}</b>
          <small>{show(Number(digit) * 10 ** (number.length - 1 - i))}</small>
        </span>
      ))}
    </div>
  );
}

function Chips({ items }) {
  return (
    <div className={styles.chips}>
      {items.map((item, i) => (
        <span key={i} className={/^[−-]?[\d\p{L}]/u.test(item) ? styles.chip : styles.sign}>
          {item}
        </span>
      ))}
    </div>
  );
}

// Движение навстречу: две стрелки и расстояние между ними
function Road({ left, right, distance }) {
  return (
    <svg viewBox="0 0 600 150" className={styles.svg}>
      <line x1="20" x2="580" y1="90" y2="90" className={styles.axis} />
      <circle cx="24" cy="90" r="10" className={styles.dot} />
      <circle cx="576" cy="90" r="10" className={styles.dot} />
      <path d="M50 66h130m-14 -10l14 10l-14 10M550 66h-130m14 -10l-14 10l14 10" className={styles.jump} />
      <text x="115" y="42" className={styles.text}>
        {left}
      </text>
      <text x="485" y="42" className={styles.text}>
        {right}
      </text>
      <text x="300" y="130" className={styles.text}>
        {distance}
      </text>
    </svg>
  );
}

// Чертёж. x от 0 до 100, y от 0 до 65, ось y смотрит вверх, масштаб по осям одинаковый
function Geometry({ points, polygons = [], lines = [], circles = [], angles = [], labels = [] }) {
  const at = (name) => [points[name][0] * 4 + 40, 300 - points[name][1] * 4];
  const middle = (names) =>
    names.map(at).reduce(([x, y], [a, b]) => [x + a / names.length, y + b / names.length], [0, 0]);
  return (
    <svg viewBox="0 0 480 340" className={styles.svg}>
      {circles.map(({ center, through }, i) => {
        const [cx, cy] = at(center);
        const [x, y] = at(through);
        return <circle key={i} cx={cx} cy={cy} r={Math.hypot(x - cx, y - cy)} className={styles.shape} />;
      })}
      {polygons.map((names, i) => (
        <polygon key={i} points={names.map((name) => at(name).join()).join(' ')} className={styles.shape} />
      ))}
      {lines.map(({ from, to, dashed }, i) => {
        const [x1, y1] = at(from);
        const [x2, y2] = at(to);
        return (
          <line key={i} {...{ x1, y1, x2, y2 }} className={dashed ? styles.dashed : styles.side} />
        );
      })}
      {angles.map(({ names, right }, i) => (
        <path key={i} d={angle(...names.map(at), right)} className={styles.angle} />
      ))}
      {Object.keys(points).map((name) => {
        const [x, y] = at(name);
        const [cx, cy] = middle(Object.keys(points));
        const far = Math.hypot(x - cx, y - cy) || 1;
        return (
          <g key={name}>
            <circle cx={x} cy={y} r="5" className={styles.dot} />
            <text x={x + ((x - cx) / far) * 22} y={y + ((y - cy) / far) * 22 + 7} className={styles.text}>
              {name}
            </text>
          </g>
        );
      })}
      {labels.map(({ between, text, dx = 0, dy = 0 }, i) => {
        const [x, y] = middle(between);
        return (
          <text key={i} x={x + dx} y={y + dy + 7} className={styles.label}>
            {text}
          </text>
        );
      })}
    </svg>
  );
}

// Угол с вершиной во второй точке: уголок или дуга
function angle(a, o, b, right) {
  const size = right ? 20 : 30;
  const [p, q] = [a, b].map(([x, y]) => {
    const length = Math.hypot(x - o[0], y - o[1]) || 1;
    return [((x - o[0]) / length) * size, ((y - o[1]) / length) * size];
  });
  const start = `M${o[0] + p[0]} ${o[1] + p[1]}`;
  if (right) {
    return `${start}l${q}L${o[0] + q[0]} ${o[1] + q[1]}`;
  }
  const sweep = p[0] * q[1] - p[1] * q[0] > 0 ? 1 : 0;
  return `${start}A${size} ${size} 0 0 ${sweep} ${o[0] + q[0]} ${o[1] + q[1]}`;
}

// График: линии заданы готовыми точками, формулы здесь не вычисляются
function Graph({ x: [left, right], y: [bottom, top], curves = [], points = [] }) {
  const unit = 400 / Math.max(right - left, top - bottom);
  const width = (right - left) * unit;
  const height = (top - bottom) * unit;
  const px = (x) => 20 + (x - left) * unit;
  const py = (y) => 20 + (top - y) * unit;
  const every = Math.ceil(Math.max(right - left, top - bottom) / 12);
  const ticks = (from, to) => range(to - from + 1).map((i) => from + i);
  return (
    <svg viewBox={`0 0 ${width + 40} ${height + 40}`} className={styles.svg}>
      {ticks(left, right).map((x) => (
        <line key={x} x1={px(x)} x2={px(x)} y1="20" y2={height + 20} className={styles.net} />
      ))}
      {ticks(bottom, top).map((y) => (
        <line key={y} x1="20" x2={width + 20} y1={py(y)} y2={py(y)} className={styles.net} />
      ))}
      <path d={`M20 ${py(0)}H${width + 30}M${px(0)} ${height + 20}V10`} className={styles.axis} />
      {ticks(left, right).map(
        (x) =>
          x !== 0 &&
          x % every === 0 && (
            <text key={x} x={px(x)} y={py(0) + 18} className={styles.tick}>
              {show(x)}
            </text>
          ),
      )}
      {ticks(bottom, top).map(
        (y) =>
          y !== 0 &&
          y % every === 0 && (
            <text key={y} x={px(0) - 12} y={py(y) + 5} className={styles.tick}>
              {show(y)}
            </text>
          ),
      )}
      {curves.map((curve, i) => (
        <polyline
          key={i}
          points={curve.map(([x, y]) => `${px(x)},${py(y)}`).join(' ')}
          className={i === 0 ? styles.curve : styles.curve2}
        />
      ))}
      {points.map(({ x, y, text }, i) => (
        <g key={i}>
          <circle cx={px(x)} cy={py(y)} r="6" className={styles.dot} />
          {text && (
            <text x={px(x) + 12} y={py(y) - 10} className={styles.mark}>
              {text}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
