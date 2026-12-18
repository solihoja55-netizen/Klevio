import ru from '@/locales/ru.json';
import { Button } from './Button';
import { SlowNote } from './SlowNote';

// «Показать ещё» под длинным списком. Свойства — поле more из usePages
export function MoreButton({ isVisible, isSending, error, load }) {
  if (!isVisible) {
    return null;
  }
  return (
    <>
      {error && <p role="alert">{error}</p>}
      <Button variant="plain" onClick={load} disabled={isSending}>
        {isSending ? ru.loading.text : ru.common.more}
      </Button>
      <SlowNote isWaiting={isSending} />
    </>
  );
}
