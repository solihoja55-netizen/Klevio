import ru from '@/locales/ru.json';
import styles from './Admin.module.css';

const TONES = { published: styles.good, soon: styles.warm, hidden: '' };

// Статус курса
export function StatusTag({ status }) {
  return <span className={`${styles.tag} ${TONES[status]}`}>{ru.admin.statuses[status]}</span>;
}
