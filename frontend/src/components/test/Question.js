import { useEffect, useRef } from 'react';
import { ChessBoard } from '@/components/lesson/ChessBoard';
import { Button } from '@/components/ui/Button';
import { OptionButton } from '@/components/ui/OptionButton';
import { SlowNote } from '@/components/ui/SlowNote';
import { useLocale } from '@/context/LocaleContext';
import styles from './Question.module.css';

// Варианты — поля доски: отвечают нажатием на кружок, а не кнопкой
function isSquareQuestion({ fen, options }) {
  return Boolean(fen) && options.every((option) => /^[a-h][1-8]$/.test(option));
}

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
  const { answer, fen, options } = question;
  const isOnBoard = isSquareQuestion(question);
  const isOpen = !answer && chosen === null; // ещё не ответили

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
      {fen && (
        <div className={styles.board}>
          <ChessBoard
            fen={fen}
            {...(isOnBoard && {
              circles: options,
              marked: chosen === null ? [] : [options[chosen]],
              hinted: answer?.isCorrect ? [options[answer.option]] : [],
              checked: answer && !answer.isCorrect ? options[answer.option] : undefined,
              onSquare: ({ name }) => isOpen && options.includes(name) && onAnswer(options.indexOf(name)),
            })}
          />
        </div>
      )}
      {isOnBoard && isOpen && <p>{t.onBoard}</p>}
      {!isOnBoard && options.map((option, i) => (
        <OptionButton
          key={i}
          state={getState(i)}
          disabled={!isOpen}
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
