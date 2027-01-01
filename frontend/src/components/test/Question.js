import { useEffect, useRef } from 'react';
import { ChessBoard } from '@/components/lesson/ChessBoard';
import { Button } from '@/components/ui/Button';
import { OptionButton } from '@/components/ui/OptionButton';
import { SlowNote } from '@/components/ui/SlowNote';
import { useLocale } from '@/context/LocaleContext';
import styles from './Question.module.css';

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
  const { ui, fill, plural, getErrorText } = useLocale();
  const t = ui.test;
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
      <h1 ref={titleRef} tabIndex={-1} className={styles.title} dir="auto">
        {question.text}
      </h1>
      {question.fen && (
        <div className={styles.board}>
          <ChessBoard fen={question.fen} />
        </div>
      )}
      {question.options.map((option, i) => (
        <OptionButton
          key={i}
          state={getState(i)}
          disabled={Boolean(answer) || chosen !== null}
          onClick={() => onAnswer(i)}
        >
          <span dir="auto">{option}</span>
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
        {!answer && error && <strong className={styles.wrong}>{getErrorText(error)}</strong>}
        <SlowNote isWaiting={chosen !== null} />
      </div>
    </div>
  );
}
