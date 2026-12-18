import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { SlowNote } from '@/components/ui/SlowNote';
import { useAction } from '@/hooks/useAction';
import ru from '@/locales/ru.json';
import styles from './Admin.module.css';

// Окно «вы уверены?». children — поля формы, их значения получит onConfirm(values).
// Если onConfirm бросит ошибку, окно останется открытым и покажет её
function ConfirmDialog({ title, text, confirmText, onConfirm, onClose, children }) {
  const { isSending, error, run } = useAction();

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (await run(() => onConfirm(values))) {
      onClose();
    }
  }

  return (
    <Dialog title={title} onClose={() => !isSending && onClose()}>
      <form onSubmit={handleSubmit}>
        {text && <p>{text}</p>}
        {children}
        <ErrorText error={error} />
        <div className={styles.row}>
          <Button type="submit" disabled={isSending}>
            {isSending ? ru.admin.sending : confirmText}
          </Button>
          <Button variant="plain" onClick={onClose} disabled={isSending}>
            {ru.admin.cancel}
          </Button>
          <SlowNote isWaiting={isSending} />
        </div>
      </form>
    </Dialog>
  );
}

// Ошибка API. У ошибки проверки важнее подробности: «Название не короче 2 символов»
export function ErrorText({ error }) {
  if (!error) {
    return null;
  }
  const fields = Array.isArray(error.details) ? error.details : [];
  const texts = fields.length > 0 ? fields.map(({ message }) => message) : [error.message];
  return (
    <div className={styles.error} role="alert">
      {[...new Set(texts)].map((text) => (
        <p key={text}>{text}</p>
      ))}
    </div>
  );
}

// Окно открывает ask: const { ask, dialog } = useConfirm(); ask({ title, text, confirmText, onConfirm })
export function useConfirm() {
  const [options, setOptions] = useState(null);
  return {
    ask: setOptions,
    dialog: options && <ConfirmDialog {...options} onClose={() => setOptions(null)} />,
  };
}
