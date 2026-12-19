import { useId } from 'react';
import { useLocale } from '@/context/LocaleContext';
import styles from './Field.module.css';

// error — ошибка { code, limit } или готовый текст.
// hideLabel: подпись слышат только программы чтения экрана (например, у строки поиска)
// Общая обёртка поля: подпись, подсказка и текст ошибки.
// children — функция, она получает свойства, которые связывают поле с подписью и ошибкой
export function Field({ label, hideLabel, hint, error, children }) {
  const id = useId();
  const noteId = `${id}-note`;
  const { getErrorText } = useLocale();
  const note = (typeof error === 'object' ? getErrorText(error) : error) || hint;

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={hideLabel ? 'visually-hidden' : styles.label}>
        {label}
      </label>
      {children({
        id,
        className: styles.control,
        'aria-invalid': Boolean(error),
        'aria-describedby': note ? noteId : undefined,
      })}
      {note && (
        <p id={noteId} className={error ? styles.error : styles.hint}>
          {note}
        </p>
      )}
    </div>
  );
}
