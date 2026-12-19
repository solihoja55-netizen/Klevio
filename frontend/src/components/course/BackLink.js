import Link from 'next/link';
import styles from './BackLink.module.css';

export function BackLink({ href, text }) {
  return (
    <Link href={href} className={styles.back}>
      <span className="arrow" aria-hidden="true">
        ←
      </span>{' '}
      {text}
    </Link>
  );
}
