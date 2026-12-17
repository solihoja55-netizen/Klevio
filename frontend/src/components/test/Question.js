import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { OptionButton } from '@/components/ui/OptionButton';
import { SlowNote } from '@/components/ui/SlowNote';
import { fill, plural } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './Question.module.css';

const t = ru.test;

// Один вопрос. chosen: вариант, который проверяет сервер. question.answer: уже проверенный ответ
export function Question({
  question,
  number,
  total,
  chosen,
  loss,
  error,
  isLast,
  onAnswer,
  onNext,
}) {
  const titleRef = useRef(null);
  const { answer } = question;

  // Новый вопрос: программа чтения экрана читает его, а с клавиатуры удобно идти к вариантам
  useEffect(() => {
    titleRef.current.focus({ preventScroll: true });
  }, []);

  function getState(i) {
    if (answer) {
      return answer.option === i ? (answer.isCorrect ? 'correct' : 'wrong') : 'idle';
    }
    return chosen === i ? 'selected' : 'idle';
  }

  return (
    <div>
      <p className={styles.number}>{fill(t.question, { number, total })}</p>
      <h1 ref={titleRef} tabIndex={-1} className={styles.title}>
        {question.text}
      </h1>
      {question.options.map((option, i) => (
        <OptionButton
          key={i}
          state={getState(i)}
          disabled={Boolean(answer) || chosen !== null}
          onClick={() => onAnswer(i)}
        >
          {option}
        </OptionButton>
      ))}
      <div className={styles.feedback} aria-live="polite">
        {answer && (
          <>
            <strong className={answer.isCorrect ? styles.right : styles.wrong}>
              {answer.isCorrect
                ? t.right[number % t.right.length]
                : fill(t.wrong, { diamonds: plural(loss?.diamonds ?? 1, t.diamondCount) })}
            </strong>
            <Button onClick={onNext} autoFocus>
              {isLast ? t.toResult : t.next}
            </Button>
          </>
        )}
        {!answer && chosen !== null && <span className={styles.sending}>{t.sending}</span>}
        {!answer && error && <strong className={styles.wrong}>{error}</strong>}
        <SlowNote isWaiting={chosen !== null} />
      </div>
    </div>
  );
}
