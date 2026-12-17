import styles from './SectionTitle.module.css';

export function SectionTitle({ title, text }) {
  return (
    <>
      <h2 className={styles.title}>{title}</h2>
      {text && <p className={styles.text}>{text}</p>}
    </>
  );
}
