import { Button } from '@/components/ui/Button';
import { SlowNote } from '@/components/ui/SlowNote';
import { Textarea } from '@/components/ui/Textarea';
import { useLocale } from '@/context/LocaleContext';
import { useNote } from '@/hooks/useNote';
import styles from './NoteEditor.module.css';

export function NoteEditor({ lessonId, userId }) {
  const { ui, fill, getErrorText } = useLocale();
  const t = ui.lesson.note;
  const { stage, error, text, change, save, reload } = useNote(lessonId, userId);

  if (stage === 'loadError') {
    return (
      <div role="alert">
        <h2>{t.title}</h2>
        <p className={styles.error}>{t.loadError}</p>
        <Button onClick={reload}>{ui.common.retry}</Button>
      </div>
    );
  }

  const isLoading = stage === 'loading';
  return (
    <>
      <h2>{t.title}</h2>
      <Textarea
        label={t.title}
        hideLabel
        rows={5}
        maxLength={5000}
        placeholder={isLoading ? ui.loading.text : t.placeholder}
        disabled={isLoading}
        value={text}
        onChange={(event) => change(event.target.value)}
      />
      <p className={`${styles.status} ${styles[stage] ?? ''}`} role="status">
        {stage === 'error' ? fill(t.error, { reason: getErrorText(error) }) : t[stage]}
      </p>
      <SlowNote isWaiting={isLoading || stage === 'saving'} />
      {stage === 'error' && <Button onClick={save}>{t.retry}</Button>}
    </>
  );
}
