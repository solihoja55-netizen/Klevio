import styles from './Tag.module.css';

// Короткая метка. tone: plain (голубая) или ok (зелёная)
export function Tag({ tone = 'plain', children }) {
  return <span className={`${styles.tag} ${styles[tone]}`}>{children}</span>;
}
