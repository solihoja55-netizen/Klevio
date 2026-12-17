import ru from '@/locales/ru.json';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <strong className={styles.logo}>Klevio</strong>
      <span>{ru.footer.about}</span>
    </footer>
  );
}
