import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { SlowNote } from '@/components/ui/SlowNote';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useAction } from '@/hooks/useAction';
import styles from './Row.module.css';

// «Убрать курс?» Прогресс не удаляется: если начать курс снова, он вернётся
export function RemoveCourseDialog({ course, onClose }) {
  const { ui, fill, getName, getErrorText } = useLocale();
  const t = ui.cabinet.courses;
  const { removeCourse, showToast } = useCabinet();
  const { isSending, error, run } = useAction();

  async function handleRemove() {
    if (await run(() => removeCourse(course._id))) {
      showToast(t.removed);
      onClose();
    }
  }

  return (
    <Dialog title={t.removeTitle} onClose={() => !isSending && onClose()}>
      <p>{fill(t.removeText, { title: getName(course.title) })}</p>
      {error && (
        <p className={styles.error} role="alert">
          {getErrorText(error)}
        </p>
      )}
      <Button variant="danger" onClick={handleRemove} disabled={isSending}>
        {t.remove}
      </Button>
      <SlowNote isWaiting={isSending} />
    </Dialog>
  );
}
