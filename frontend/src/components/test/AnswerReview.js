import { ChessBoard } from '@/components/lesson/ChessBoard';
import { useLocale } from '@/context/LocaleContext';
import styles from './AnswerReview.module.css';

// Разбор ответов. correct и explanation сервер присылает только после успешного теста
export function AnswerReview({ questions, isPassed }) {
  const { ui, fill } = useLocale();
  const t = ui.result;
  return (
    <div>
      <h2>{t.review}</h2>
      {!isPassed && <p className={styles.soft}>{t.reviewLocked}</p>}
      <ol className={styles.list}>
        {questions.map(({ _id, text, fen, options, answer, correct, explanation }, i) => {
          let verdict = t.skipped;
          if (answer) {
            verdict = answer.isCorrect ? t.right : t.wrong;
          }
          return (
            <li key={_id} className={styles.item}>
              <span className={styles.number} aria-hidden="true">
                {i + 1}
              </span>
              <div className={styles.text}>
                <strong dir="auto">{text}</strong>
                {fen && (
                  <div className={styles.board}>
                    <ChessBoard fen={fen} />
                  </div>
                )}
                {answer && (
                  <p className={styles.soft}>{fill(t.answer, { text: answer.square ?? options[answer.option] })}</p>
                )}
                {isPassed && !answer?.isCorrect && <p>{fill(t.correct, { text: options[correct] })}</p>}
                {explanation && (
                  <p className={styles.soft} dir="auto">
                    {explanation}
                  </p>
                )}
              </div>
              <span className={answer?.isCorrect ? styles.right : styles.wrong}>{verdict}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
