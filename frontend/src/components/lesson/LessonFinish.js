import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { SlowNote } from '@/components/ui/SlowNote';
import { fill, formatTime, plural } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './LessonFinish.module.css';

const t = ru.lesson.finish;

// Конец урока: тест, а если его нет, отметка «Урок пройден»
export function LessonFinish({ test, isCompleted, onComplete }) {
  return (
    <div>
      <h2>{test ? t.testTitle : t.markTitle}</h2>
      {isCompleted && (
        <p className={styles.done} role="status">
          <span aria-hidden="true">✓</span> {t.done}
        </p>
      )}
      {test && <TestInvitation test={test} isCompleted={isCompleted} />}
      {!test && !isCompleted && <MarkButton onComplete={onComplete} />}
    </div>
  );
}

function TestInvitation({ test, isCompleted }) {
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
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');

  async function handleClick() {
    setError('');
    setIsSending(true);
    try {
      await onComplete(); // после успеха эта кнопка исчезнет
    } catch (failure) {
      setError(failure.message);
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
          {error}
        </p>
      )}
    </>
  );
}
