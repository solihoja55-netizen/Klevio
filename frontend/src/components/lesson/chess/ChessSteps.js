import { Chess } from 'chess.js';
import { useCallback, useEffect, useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { PuzzleLayout } from '@/components/cabinet/PuzzleLayout';
import { PlayBoard } from '@/components/chess/PlayBoard';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SlowNote } from '@/components/ui/SlowNote';
import { useLocale } from '@/context/LocaleContext';
import { api } from '@/lib/api';
import styles from './ChessSteps.module.css';

const REPLY_MS = 700; // пауза перед ответом соперника

function makeMove(fen, move) {
  const chess = new Chess(fen);
  chess.move(move);
  return chess.fen();
}

// Задания на доске в уроке шахмат. Какой ход верный, знает только сервер, он же помнит,
// на каком задании ученик остановился. onDone — решены все: тест урока открыт
export function ChessSteps({ lessonId, onDone }) {
  const [state, setState] = useState({ data: null, error: null });
  const [notice, setNotice] = useState(null); // почему задания загрузились заново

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
      {(data) =>
        data.step ? (
          <Step
            key={data.number}
            lessonId={lessonId}
            data={data}
            notice={notice}
            onDone={onDone}
            onNext={handleNext}
            onLost={(error) => {
              setNotice(error); // это задание уже решили в другой вкладке
              open();
            }}
          />
        ) : (
          <AllSolved total={data.total} onRestart={() => open(true)} />
        )
      }
    </PageState>
  );
}

// Одно задание. reply — ход соперника, который доска покажет после паузы
function Step({ lessonId, data, notice, onDone, onNext, onLost }) {
  const { ui, fill, getErrorText } = useLocale();
  const t = ui.lesson.boardSteps;
  const { step, number, total } = data;
  const [me] = useState(() => new Chess(step.fen).turn());
  const [board, setBoard] = useState({ fen: step.fen, lastMove: step.lastMove });
  const [reply, setReply] = useState(null);
  const [played, setPlayed] = useState(step.played);
  const [sent, setSent] = useState(null); // ход, который проверяет сервер: { move, before }
  const [status, setStatus] = useState(null); // ответ сервера на последний ход
  const [answer, setAnswer] = useState(null); // верный ход, если долго не получается
  const [hasHint, setHasHint] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!reply) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setBoard(({ fen }) => ({ fen: makeMove(fen, reply), lastMove: reply }));
      setReply(null);
    }, REPLY_MS);
    return () => clearTimeout(timer);
  }, [reply]);

  // Свой ход показываем сразу, не дожидаясь ответа
  function handleMove(move) {
    const before = board;
    setBoard({ fen: makeMove(board.fen, move), lastMove: move });
    send({ move, before });
  }

  // Ответ не пришёл — отправим тот же ход ещё раз: верный сервер дважды не засчитает
  async function send(attempt) {
    setError(null);
    setSent(attempt);
    try {
      const { data: response } = await api('POST', `/lessons/${lessonId}/steps/move`, {
        step: number,
        played,
        ...attempt.move,
      });
      setSent(null);
      handleResponse(response, attempt.before);
    } catch (failure) {
      if (failure.code === 'CHESS_STEP_CHANGED') {
        onLost(failure);
        return;
      }
      setError(failure);
    }
  }

  function handleResponse(response, before) {
    setStatus(response.status);
    setAnswer(response.answer ?? null);
    if (response.status === 'solved') {
      setResult(response);
      if (!response.next.step) {
        onDone();
      }
    } else if (response.status === 'right') {
      setPlayed(response.played);
      setReply(response.reply);
    } else {
      setBoard(before); // фигура возвращается на место
    }
  }

  const isMyMove = !sent && !result && !reply;
  const isLast = number === total - 1;
  const messages = {
    wrong: answer ? t.shown : t.wrong,
    illegal: ui.cabinet.chess.illegal,
    right: ui.chess.right,
    solved: isLast ? t.done : t.solved,
  };
  const position = fill(t.position, { number: number + 1, total });
  return (
    <div className={styles.steps}>
      <Position text={position} percent={((number + (result ? 1 : 0)) / total) * 100} />
      {/* Задание над доской: на телефоне его видно вместе с фигурами */}
      <p className={styles.task} dir="auto">
        {step.task}
      </p>
      <PuzzleLayout
        state={(result && 'win') || (status === 'wrong' && !sent && 'sad')}
        message={
          status && !sent ? (
            <span className={status === 'wrong' ? styles.bad : styles.good}>{messages[status]}</span>
          ) : (
            ui.lesson.turn[me]
          )
        }
        board={
          <PlayBoard
            chess={new Chess(board.fen)}
            color={isMyMove ? me : null}
            lastMove={board.lastMove}
            hinted={answer && isMyMove ? [answer.from, answer.to] : undefined}
            isFlipped={me === 'b'}
            onMove={handleMove}
          />
        }
      >
        <div className={styles.talk}>
          <div role="status">
            {notice && !status && <p>{getErrorText(notice)}</p>}
            {result && <p dir="auto">{result.explanation}</p>}
            {hasHint && !result && <p dir="auto">{step.hint}</p>}
          </div>
          <SlowNote isWaiting={Boolean(sent) && !error} />
          {error && (
            <>
              <p className={styles.bad} role="alert">
                {getErrorText(error)}
              </p>
              <Button variant="plain" onClick={() => send(sent)}>
                {ui.common.retry}
              </Button>
            </>
          )}
          {!hasHint && !result && !error && (
            <Button variant="plain" onClick={() => setHasHint(true)}>
              {ui.cabinet.chessRoom.hint}
            </Button>
          )}
          {result && !isLast && (
            <Button onClick={() => onNext(result.next)} autoFocus>
              {t.next}
            </Button>
          )}
        </div>
      </PuzzleLayout>
    </div>
  );
}

function Position({ text, percent }) {
  return (
    <div className={styles.position}>
      <span>{text}</span>
      <ProgressBar percent={percent} label={text} />
    </div>
  );
}

// Ученик вернулся в урок, где всё уже решено
function AllSolved({ total, onRestart }) {
  const { ui, fill } = useLocale();
  const t = ui.lesson.boardSteps;
  return (
    <>
      <Position text={fill(t.position, { number: total, total })} percent={100} />
      <p className={styles.good}>{t.done}</p>
      <Button variant="plain" onClick={onRestart}>
        {t.again}
      </Button>
    </>
  );
}
