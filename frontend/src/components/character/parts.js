import styles from './Character.module.css';

// Части тела, из которых собраны герои

export function Eye({ x, y, r, sad }) {
  return (
    <g className={styles.blink}>
      <circle cx={x} cy={y} r={r} fill="#fff" />
      {/* Грустный смотрит вниз. data-pupil ищет EyeTracker */}
      <circle className={styles.pupil} data-pupil="" cx={x} cy={sad ? y + 4 : y} r={r / 2} fill="#16294d" />
    </g>
  );
}

export function Mouth({ x, y, sad }) {
  if (sad) {
    return (
      <path d={`M${x - 11} ${y + 9}q11-11 22 0`} fill="none" stroke="#16294d" strokeWidth="5" strokeLinecap="round" />
    );
  }
  return <path className={styles.mouth} d={`M${x - 12} ${y}q12 16 24 0z`} fill="#16294d" />;
}

export function Tear({ x, y }) {
  return <path className={styles.tear} d={`M${x} ${y}q-6 9 0 12q6-3 0-12z`} fill="#5cc3ff" />;
}

// Машет только правая рука
export function Arms({ y, left, right }) {
  return (
    <g fill="none" stroke="var(--limb)" strokeWidth="7" strokeLinecap="round">
      <path d={`M${left} ${y}q-14 2-12-14`} />
      <path className={styles.arm} d={`M${right} ${y}q16-2 14-20`} />
    </g>
  );
}

export function Legs({ left, right, top }) {
  return (
    <path
      d={`M${left} ${top}V130M${right} ${top}V130`}
      stroke="var(--limb)"
      strokeWidth="8"
      strokeLinecap="round"
    />
  );
}
