import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { SlowNote } from '@/components/ui/SlowNote';
import { useLocale } from '@/context/LocaleContext';
import styles from './ChessSteps.module.css';

// Общий вид шага: что делать, доска и под ней ответ.
// answer — результат useStepAnswer, children — кнопки шага. hint — подсказка после ошибки, в контрольной её нет
export function StepFrame({ kind, text, hint, board, answer, children }) {
  const { ui, getErrorText } = useLocale();
  const t = ui.lesson.boardSteps;
  const { response, error, isSending, retry } = answer;
  const bottomRef = useRef(null);

  // На телефоне ответ и кнопка могли оказаться под нижним меню: подвигаем страницу ровно настолько,
  // чтобы их было видно
  useEffect(() => {
    bottomRef.current.scrollIntoView({ block: 'nearest' });
  }, [response, error]);

  return (
    <div className={styles[`${kind}Step`]}>
      <p className={`${styles.kind} ${styles[kind]}`}>{t.kinds[kind]}</p>
      <p className={styles.text} dir="auto">
        {text}
      </p>
      <div className={styles.board}>{board}</div>
      <div ref={bottomRef} className={styles.bottom}>
        {/* Блок есть всегда: программа чтения экрана замечает только новый текст внутри него */}
        <div role="status">{!isSending && !error && <Verdict response={response} kind={kind} hint={hint} />}</div>
        <SlowNote isWaiting={isSending} />
        {error && (
          <div className={styles.bad} role="alert">
            <p>{getErrorText(error)}</p>
            <Button variant="plain" onClick={retry}>
              {ui.common.retry}
            </Button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

// Зелёная плашка «Верно!» с объяснением или красная «Попробуй ещё» с подсказкой
function Verdict({ response, kind, hint }) {
  const { ui } = useLocale();
  const t = ui.lesson.boardSteps;
  if (!response || kind === 'watch') {
    return null;
  }
  const { status, answer, explanation } = response;
  if (status === 'solved' || status === 'right') {
    return (
      <div className={styles.good}>
        <strong>{t.solved}</strong>
        {explanation && <p dir="auto">{explanation}</p>}
      </div>
    );
  }
  const shown = kind === 'quiz' ? t.shownAnswer : t.shown;
  return (
    <div className={styles.bad}>
      <strong>{t.wrong}</strong>
      {(answer || hint) && <p dir="auto">{answer ? shown : hint}</p>}
    </div>
  );
}
