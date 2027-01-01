import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { SlowNote } from '@/components/ui/SlowNote';
import { useLocale } from '@/context/LocaleContext';
import { formatTime } from '@/lib/text';
import styles from './LessonFinish.module.css';

// Конец урока: тест, а если его нет, отметка «Урок пройден».
// isLocked — в уроке шахмат сначала решают задания на доске
export function LessonFinish({ test, isCompleted, isLocked, onComplete }) {
  const { ui } = useLocale();
  const t = ui.lesson.finish;
  return (
    <div>
      <h2>{test ? t.testTitle : t.markTitle}</h2>
      {isCompleted && (
        <p className={styles.done} role="status">
          <span aria-hidden="true">✓</span> {t.done}
        </p>
      )}
      {isLocked && <p>{ui.errors.CHESS_STEPS_FIRST}</p>}
      {!isLocked && test && <TestInvitation test={test} isCompleted={isCompleted} />}
      {!isLocked && !test && !isCompleted && <MarkButton onComplete={onComplete} />}
    </div>
  );
}

function TestInvitation({ test, isCompleted }) {
  const { ui, fill, plural } = useLocale();
  const t = ui.lesson.finish;
  const questions = plural(test.questionCount, t.questions);
  return (
    <>
      <p>
        {fill(t.testText, { questions, time: formatTime(test.timeLimit) })}{' '}
        {!isCompleted && t.testNeeded}
      </p>
      <Button href={`/tests/${test._id}`}>{t.test}</Button>
    </>
  );
}

function MarkButton({ onComplete }) {
  const { ui, getErrorText } = useLocale();
  const t = ui.lesson.finish;
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);

  async function handleClick() {
    setError(null);
    setIsSending(true);
    try {
      await onComplete(); // после успеха эта кнопка исчезнет
    } catch (failure) {
      setError(failure);
      setIsSending(false);
    }
  }

  return (
    <>
      <p>{t.markText}</p>
      <Button onClick={handleClick} disabled={isSending}>
        {isSending ? t.marking : t.mark}
      </Button>
      <div className={styles.hint}>
        <SlowNote isWaiting={isSending} />
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {getErrorText(error)}
        </p>
      )}
    </>
  );
}
