import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { SlowNote } from '@/components/ui/SlowNote';
import { useLocale } from '@/context/LocaleContext';
import { useAction } from '@/hooks/useAction';
import { getDetails } from '@/lib/errors';
import styles from './Admin.module.css';

// Окно «вы уверены?». children — поля формы, их значения получит onConfirm(values).
// Если onConfirm бросит ошибку, окно останется открытым и покажет её
function ConfirmDialog({ title, text, confirmText, onConfirm, onClose, children }) {
  const { ui } = useLocale();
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
            {isSending ? ui.admin.sending : confirmText}
          </Button>
          <Button variant="plain" onClick={onClose} disabled={isSending}>
            {ui.admin.cancel}
          </Button>
          <SlowNote isWaiting={isSending} />
        </div>
      </form>
    </Dialog>
  );
}

// Ошибка API. У ошибки проверки важнее подробности: «Название не короче 2 символов»
export function ErrorText({ error }) {
  const { ui, getErrorText } = useLocale();
  if (!error) {
    return null;
  }

  // «Название: не короче 2 символов». У поля из списка путь длинный: questions.3.text
  function getText(item) {
    const label = ui.admin.fields[item.field?.split('.').at(-1)];
    return label ? `${label}: ${getErrorText(item)}` : getErrorText(item);
  }
  const details = getDetails(error);
  const texts = (details.length > 0 ? details : [error]).map(getText);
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
