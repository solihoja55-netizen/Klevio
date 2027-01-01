import { useCallback, useEffect, useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { Character } from '@/components/character/Character';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useLocale } from '@/context/LocaleContext';
import { api } from '@/lib/api';
import styles from './ChessSteps.module.css';
import { PlayStep } from './PlayStep';
import { QuizStep } from './QuizStep';
import { WatchStep } from './WatchStep';

const VIEWS = { watch: WatchStep, play: PlayStep, quiz: QuizStep };

// Урок шахмат — лента маленьких шагов. Какой ответ верный, знает только сервер, он же помнит,
// на каком шаге ученик остановился. onDone — пройдены все: тест урока открыт
export function ChessSteps({ lessonId, onDone }) {
  const { getErrorText } = useLocale();
  const [state, setState] = useState({ data: null, error: null });
  const [notice, setNotice] = useState(null); // почему шаги загрузились заново

  const open = useCallback(
    async (isRestart = false) => {
      setState({ data: null, error: null });
      try {
        const { data } = await api('POST', `/lessons/${lessonId}/steps`, { isRestart });
        setState({ data, error: null });
      } catch (error) {
        setState({ data: null, error });
      }
    },
    [lessonId],
  );

  useEffect(() => {
    open();
  }, [open]);

  function handleNext(data) {
    setNotice(null);
    setState({ data, error: null });
  }

  return (
    <PageState state={{ ...state, reload: () => open() }}>
      {(data) => {
        const { step, number, total } = data;
        if (!step) {
          return <AllDone total={total} onRestart={() => open(true)} />;
        }
        const View = VIEWS[step.kind];
        return (
          <div className={styles.steps}>
            <Position number={number} total={total} />
            {notice && <p role="status">{getErrorText(notice)}</p>}
            <View
              key={number}
              lessonId={lessonId}
              number={number}
              step={step}
              onDone={onDone}
              onNext={handleNext}
              onLost={(error) => {
                setNotice(error); // этот шаг уже прошли в другой вкладке
                open();
              }}
            />
          </div>
        );
      }}
    </PageState>
  );
}

// number — сколько шагов уже пройдено
function Position({ number, total }) {
  const { ui, fill } = useLocale();
  const text = fill(ui.lesson.boardSteps.position, { number: Math.min(number + 1, total), total });
  return (
    <div className={styles.position}>
      <ProgressBar percent={Math.round((number / total) * 100)} label={text} />
      <span aria-hidden="true">
        {number}/{total}
      </span>
    </div>
  );
}

function AllDone({ total, onRestart }) {
  const { ui } = useLocale();
  const t = ui.lesson.boardSteps;
  return (
    <div className={styles.steps}>
      <Position number={total} total={total} />
      <div className={styles.finish}>
        <Character hero="queen" state="win" className={styles.hero} decorative />
        <p className={styles.text} role="status">
          {t.done}
        </p>
        <Button variant="plain" onClick={onRestart}>
          {t.again}
        </Button>
      </div>
    </div>
  );
}
