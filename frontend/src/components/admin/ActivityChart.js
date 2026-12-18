import { useEffect, useRef, useState } from 'react';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './ActivityChart.module.css';

const t = ru.admin.overview;
const HEIGHT = 250;
const TOP = 16;
const BOTTOM = 214;
const LEFT = 40;
const RIGHT = 14;

const days = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short', timeZone: 'UTC' });

// «2026-12-18» → «18 дек.». Дату уже посчитал сервер, поэтому часовой пояс не сдвигаем
function formatDay(day) {
  return days.format(new Date(day));
}

// Верх шкалы: ближайшее круглое число, которое делится на 4 деления
function getMax(values) {
  const max = Math.max(...values, 4);
  const step = 10 ** Math.floor(Math.log10(max / 4));
  const nice = [1, 2, 5, 10].find((k) => k * step * 4 >= max) * step;
  return nice * 4;
}

// Линия по дням. activity: [{ day, students }]
export function ActivityChart({ activity }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0); // рисуем по ширине блока, чтобы подписи не сжимались
  const [chosen, setChosen] = useState(null); // день под пальцем или мышью
  const last = activity.length - 1;
  const max = getMax(activity.map(({ students }) => students));

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const getX = (index) => LEFT + (index * (width - LEFT - RIGHT)) / last;
  const getY = (value) => BOTTOM - (value / max) * (BOTTOM - TOP);

  function handleMove(event) {
    const x = event.clientX - ref.current.getBoundingClientRect().left;
    const index = Math.round(((x - LEFT) / (width - LEFT - RIGHT)) * last);
    setChosen(Math.max(0, Math.min(last, index)));
  }

  function handleKey(event) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step) {
      event.preventDefault();
      setChosen((old) => Math.max(0, Math.min(last, (old ?? last) + step)));
    }
  }

  const index = chosen ?? last;
  const { day, students } = activity[index];
  const text = fill(t.chartPoint, { day: formatDay(day), count: students });

  return (
    <>
      <div
        ref={ref}
        className={styles.chart}
        role="img"
        tabIndex={0}
        aria-label={`${t.chartLabel}. ${text}`}
        onPointerMove={handleMove}
        onPointerDown={handleMove}
        onPointerLeave={() => setChosen(null)}
        onKeyDown={handleKey}
        onBlur={() => setChosen(null)}
      >
        {width > 0 && (
          <svg viewBox={`0 0 ${width} ${HEIGHT}`} aria-hidden="true">
            <Grid max={max} width={width} getY={getY} />
            <DayLabels activity={activity} width={width} getX={getX} />
            <Line activity={activity} getX={getX} getY={getY} />
            <path className={styles.cross} d={`M${getX(index)} ${TOP}V${BOTTOM}`} />
            <circle className={styles.dot} cx={getX(index)} cy={getY(students)} r="5" />
          </svg>
        )}
        <span
          className={styles.tip}
          style={{ left: Math.min(Math.max(getX(index), 75), Math.max(width - 75, 75)) }}
        >
          {text}
        </span>
      </div>
      <details className={styles.table}>
        <summary>{t.chartTable}</summary>
        <ul>
          {activity
            .filter((item) => item.students > 0)
            .map((item) => (
              <li key={item.day}>
                {fill(t.chartPoint, { day: formatDay(item.day), count: item.students })}
              </li>
            ))}
        </ul>
        <p>{t.chartZero}</p>
      </details>
    </>
  );
}

function Grid({ max, width, getY }) {
  return [0, 1, 2, 3, 4].map((step) => {
    const value = (max / 4) * step;
    return (
      <g key={step}>
        <path className={styles.grid} d={`M${LEFT} ${getY(value)}H${width - RIGHT}`} />
        <text x={LEFT - 10} y={getY(value) + 4} textAnchor="end">
          {value}
        </text>
      </g>
    );
  });
}

function DayLabels({ activity, width, getX }) {
  const last = activity.length - 1;
  const step = Math.ceil(activity.length / (width < 480 ? 4 : 7));
  // Отсчитываем от конца, чтобы сегодняшний день был подписан всегда
  return activity.map(({ day }, i) =>
    (last - i) % step === 0 && (i === last || getX(i) > LEFT + 12 || i === 0) ? (
      <text key={day} x={getX(i)} y={BOTTOM + 24} textAnchor={i === last ? 'end' : 'middle'}>
        {formatDay(day)}
      </text>
    ) : null,
  );
}

function Line({ activity, getX, getY }) {
  const points = activity.map(({ students }, i) => `${getX(i)} ${getY(students)}`).join('L');
  const last = activity.length - 1;
  return (
    <>
      <path className={styles.area} d={`M${points}L${getX(last)} ${BOTTOM}L${getX(0)} ${BOTTOM}z`} />
      <path className={styles.line} d={`M${points}`} />
    </>
  );
}
