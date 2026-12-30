import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SlowNote } from '@/components/ui/SlowNote';
import { useLocale } from '@/context/LocaleContext';
import { useAction } from '@/hooks/useAction';
import { api } from '@/lib/api';
import { getAskText, showMath, showUnit } from './practiceText';
import styles from './PracticeView.module.css';

// Условие, поле ответа и разбор. Верно или нет, решает сервер
export function PracticeTask({ task, path, result, onResult, onLost, onNext }) {
  const locale = useLocale();
  const { ui } = locale;
  const t = ui.practice;
  const [answer, setAnswer] = useState('');
  const checking = useAction();
  const titleRef = useRef(null);
  const isAnswered = Boolean(result?.next);

  // Новая задача: программа чтения экрана читает условие
  useEffect(() => {
    titleRef.current.focus({ preventScroll: true });
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    checking.run(async () => {
      try {
        const { data } = await api('POST', path, { taskId: task._id, answer });
        onResult(data);
      } catch (error) {
        if (error.code === 'PRACTICE_TASK_CHANGED') {
          onLost(error);
          return;
        }
        throw error; // можно нажать ещё раз: дважды сервер не засчитает
      }
    });
  }

  // У ошибки в самом ответе есть подробности: «Введите число…»
  const error = checking.error && (checking.error.details?.[0] ?? checking.error);
  return (
    <div>
      <div className={styles.task}>
        <h2 ref={titleRef} tabIndex={-1}>
          {task.about ? t.about[task.about] : getAskText(task, locale)}
        </h2>
        {task.about && task.ask !== 'find' && <p>{getAskText(task, locale)}</p>}
        {task.expr && (
          <p className={styles.expr} dir="ltr">
            {showMath(task.expr, locale)}
          </p>
        )}
        {task.given.length > 0 && <Given task={task} />}
      </div>
      {!isAnswered && (
        <form onSubmit={handleSubmit}>
          <Input
            label={task.unit ? `${t.answer}, ${t.units[task.unit]}` : t.answer}
            hint={t.hints[task.format]}
            error={error}
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            maxLength={30}
            autoComplete="off"
            dir="ltr"
          />
          {result?.status === 'unreduced' && (
            <p className={styles.unreduced} role="status">
              {t.unreduced}
            </p>
          )}
          <Button type="submit" disabled={checking.isSending || !answer.trim()}>
            {t.check}
          </Button>
          <SlowNote isWaiting={checking.isSending} />
        </form>
      )}
      <div aria-live="polite">{isAnswered && <Result result={result} onNext={onNext} />}</div>
    </div>
  );
}

// «Дано» и «Найти»
function Given({ task }) {
  const locale = useLocale();
  const { ui } = locale;
  const t = ui.practice;
  const names = t.quantities;
  return (
    <dl className={styles.given}>
      <dt>{t.given}</dt>
      {task.given.map(({ name, symbol, value, unit }) => (
        <dd key={symbol + name}>
          {name && <span>{names[name]}</span>}{' '}
          <bdi dir="ltr">
            {symbol && `${symbol} = `}
            {showMath(value, locale)}
            {showUnit(unit, ui)}
          </bdi>
        </dd>
      ))}
      <dt>{t.find}</dt>
      <dd>
        <span>{names[task.find.name]}</span> <bdi dir="ltr">{task.find.symbol}</bdi>
      </dd>
    </dl>
  );
}

function Result({ result, onNext }) {
  const locale = useLocale();
  const { ui, fill, plural } = locale;
  const t = ui.practice;
  const isRight = result.status === 'right';
  const answer = `${showMath(result.answer, locale)}${showUnit(result.unit, ui)}`;
  return (
    <div className={styles.result}>
      <strong className={isRight ? styles.right : styles.wrong}>
        {isRight ? ui.test.right[0] : fill(ui.review.wrong, { answer })}
      </strong>
      {result.diamonds > 0 && (
        <p className={styles.right}>
          <bdi dir="ltr">+</bdi>
          {plural(result.diamonds, ui.diamondCount)}
        </p>
      )}
      {result.isHarder && <p>{t.harder}</p>}
      {result.steps.length > 0 && (
        <>
          <h3>{t.solution}</h3>
          <ol className={styles.steps}>
            {result.steps.map(({ note, expr }, i) => (
              <li key={i}>
                {t.steps[note]}
                <p>
                  <bdi dir="ltr">{showMath(expr, locale)}</bdi>
                </p>
              </li>
            ))}
          </ol>
        </>
      )}
      <Button onClick={onNext} autoFocus>
        {t.next}
      </Button>
    </div>
  );
}
