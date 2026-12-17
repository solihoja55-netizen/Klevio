import { Button } from '@/components/ui/Button';
import { SlowNote } from '@/components/ui/SlowNote';
import { Textarea } from '@/components/ui/Textarea';
import { useNote } from '@/hooks/useNote';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './NoteEditor.module.css';

const t = ru.lesson.note;

export function NoteEditor({ lessonId, userId }) {
  const { stage, reason, text, change, save, reload } = useNote(lessonId, userId);

  if (stage === 'loadError') {
    return (
      <div role="alert">
        <h2>{t.title}</h2>
        <p className={styles.error}>{t.loadError}</p>
        <Button onClick={reload}>{ru.common.retry}</Button>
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
        placeholder={isLoading ? ru.loading.text : t.placeholder}
        disabled={isLoading}
        value={text}
        onChange={(event) => change(event.target.value)}
      />
      <p className={`${styles.status} ${styles[stage] ?? ''}`} role="status">
        {stage === 'error' ? fill(t.error, { reason }) : t[stage]}
      </p>
      <SlowNote isWaiting={isLoading || stage === 'saving'} />
      {stage === 'error' && <Button onClick={save}>{t.retry}</Button>}
    </>
  );
}
