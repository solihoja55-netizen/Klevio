import styles from './ProgressBar.module.css';

// percent: от 0 до 100, его считает сервер
export function ProgressBar({ percent, label }) {
  return (
    <div
      className={styles.bar}
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={styles.fill} style={{ width: `${percent}%` }} />
    </div>
  );
}
