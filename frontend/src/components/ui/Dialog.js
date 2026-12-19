import { useEffect, useRef } from 'react';
import { useLocale } from '@/context/LocaleContext';
import { Button } from './Button';
import styles from './Dialog.module.css';

// Окно поверх страницы. Пока компонент на экране, окно открыто.
// <dialog> сам держит фокус внутри и закрывается по Esc
export function Dialog({ title, onClose, children }) {
  const { ui } = useLocale();
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  // Нажали на тёмный фон, а не на само окно
  function handleClick(event) {
    if (event.target === ref.current) {
      onClose();
    }
  }

  function handleCancel(event) {
    event.preventDefault(); // окно убирает React, а не браузер
    onClose();
  }

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-label={title}
      onClick={handleClick}
      onCancel={handleCancel}
    >
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2>{title}</h2>
          <Button variant="plain" onClick={onClose}>
            {ui.common.close}
          </Button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
