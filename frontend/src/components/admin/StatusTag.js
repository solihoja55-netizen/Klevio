import { useLocale } from '@/context/LocaleContext';
import styles from './Admin.module.css';

const TONES = { published: styles.good, soon: styles.warm, hidden: '' };

// Статус курса
export function StatusTag({ status }) {
  const { ui } = useLocale();
  return <span className={`${styles.tag} ${TONES[status]}`}>{ui.admin.statuses[status]}</span>;
}
