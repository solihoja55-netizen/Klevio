import { useLocale } from '@/context/LocaleContext';
import { Button } from './Button';
import { SlowNote } from './SlowNote';

// «Показать ещё» под длинным списком. Свойства — поле more из usePages
export function MoreButton({ isVisible, isSending, error, load }) {
  const { ui, getErrorText } = useLocale();
  if (!isVisible) {
    return null;
  }
  return (
    <>
      {error && <p role="alert">{getErrorText(error)}</p>}
      <Button variant="plain" onClick={load} disabled={isSending}>
        {isSending ? ui.loading.text : ui.common.more}
      </Button>
      <SlowNote isWaiting={isSending} />
    </>
  );
}
