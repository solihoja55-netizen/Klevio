import Link from 'next/link';
import styles from './Button.module.css';

// С href это ссылка, без него обычная кнопка. Выглядят одинаково.
// variant: primary (синяя), light (белая, для синего фона), plain (с рамкой, для второстепенных действий)
// или danger (как plain, но красная: для удаления)
export function Button({ href, variant = 'primary', type = 'button', children, ...props }) {
  const className = `${styles.button} ${styles[variant]}`;

  // К месту на этой же странице ведёт обычная ссылка:
  // Link не прокручивает второй раз, если адрес не изменился
  if (href?.startsWith('#')) {
    return (
      <a href={href} className={className} {...props}>
        {children}
      </a>
    );
  }
  if (href) {
    return (
      <Link href={href} className={className} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={className} {...props}>
      {children}
    </button>
  );
}
