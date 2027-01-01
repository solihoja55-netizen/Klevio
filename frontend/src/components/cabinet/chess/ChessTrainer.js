import { Chess } from 'chess.js';
import { useCallback, useEffect, useState } from 'react';
import { PlayBoard } from '@/components/chess/PlayBoard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SlowNote } from '@/components/ui/SlowNote';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { usePackRefresh } from '@/hooks/usePackRefresh';
import { api } from '@/lib/api';
import { PageState } from '../PageState';
import { PuzzleLayout } from '../PuzzleLayout';
import styles from './Chess.module.css';
import { translateSan } from './translateSan';

const STEP_MS = 800; // пауза между ходами, когда ходит соперник или показываем решение

// Тренажёр задач. Задачу под рейтинг ученика подбирает сервер, он же проверяет каждый ход
export function ChessTrainer() {
  const { ui, getErrorText } = useLocale();
  const { showToast } = useCabinet();
  const [state, setState] = useState({ data: null, error: null });

  const open = useCallback(async () => {
    setState({ data: null, error: null });
    try {
      const { data } = await api('POST', '/chess/puzzle');
      setState({ data, error: null });
    } catch (error) {
      setState({ data: null, error });
    }
  }, []);

  useEffect(() => {
    open();
  }, [open]);

  // Задачу уже решили в другой вкладке: берём новую
  function handleLost(error) {
    showToast(getErrorText(error));
    open();
  }

  return (
    <PageState state={{ ...state, reload: open }}>
      {(data) =>
        data.puzzle ? (
          <Task
            key={data.puzzle._id}
            data={data}
            onNext={(next) => setState({ data: next, error: null })}
            onLost={handleLost}
          />
        ) : (
          <EmptyState title={ui.errors.CHESS_NO_PUZZLES}>
            <Button href="/learn/chess">{ui.cabinet.nav.chess}</Button>
          </EmptyState>
        )
      }
    </PageState>
  );
}

function makeMove(fen, move) {
  const chess = new Chess(fen);
  chess.move(move);
  return chess.fen();
}

// Одна задача. steps — ходы, которые доска ещё покажет сама: ответ соперника или решение
function Task({ data, onNext, onLost }) {
  const { ui, getErrorText } = useLocale();
  const t = ui.chess;
  const { puzzle } = data;
  const onSolved = usePackRefresh();
  const [me] = useState(() => new Chess(puzzle.fen).turn());
  const [board, setBoard] = useState({ fen: puzzle.fen, lastMove: puzzle.lastMove });
  const [steps, setSteps] = useState([]);
  const [played, setPlayed] = useState(puzzle.played);
  const [sent, setSent] = useState(null); // ход, который проверяет сервер: { move, before }
  const [message, setMessage] = useState('find');
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null); // итог задачи

  useEffect(() => {
    if (steps.length === 0) {
      return undefined;
    }
    const [move, ...rest] = steps;
    const timer = setTimeout(() => {
      setBoard(({ fen }) => ({ fen: makeMove(fen, move), lastMove: move }));
      setSteps(rest);
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [steps]);

  // Свой ход показываем сразу, не дожидаясь ответа
  function handleMove(move) {
    const before = board;
    setBoard({ fen: makeMove(board.fen, move), lastMove: move });
    send({ move, before });
  }

  // Ответ не пришёл — отправим тот же ход ещё раз: дважды сервер его не засчитает
  async function send(attempt) {
    setError(null);
    setSent(attempt);
    try {
      const { data: answer } = await api('POST', '/chess/puzzle/move', {
        puzzleId: puzzle._id,
        played,
        ...attempt.move,
      });
      setSent(null);
      handleAnswer(answer, attempt.before);
    } catch (failure) {
      if (failure.code === 'CHESS_PUZZLE_CHANGED') {
        onLost(failure);
        return;
      }
      setError(failure);
    }
  }

  function handleAnswer(answer, before) {
    if (answer.status === 'illegal') {
      setBoard(before);
      setMessage('find');
    } else if (answer.status === 'right') {
      setPlayed(answer.played);
      setSteps([answer.reply]);
      setMessage('right');
    } else {
      setResult({ ...answer, solutionFen: before.fen });
      setMessage(answer.status);
      if (answer.status === 'solved') {
        onSolved(answer.next.pack);
      } else {
        setBoard(before); // ошибка: возвращаем фигуру и показываем верные ходы
        setSteps(answer.solution);
      }
    }
  }

  const isMyMove = !sent && !result && steps.length === 0;
  const text = message === 'find' ? `${ui.lesson.turn[me]} ${t.find}` : t[message];
  // После ответа полоска уже считает эту задачу
  const { rating, pack } = result ? result.next : data;
  return (
    <div className={styles.trainer}>
      <Score rating={rating} change={result?.change} pack={pack} />
      <PuzzleLayout
        state={result && (result.status === 'solved' ? 'win' : 'sad')}
        message={text}
        board={
          <PlayBoard
            chess={new Chess(board.fen)}
            color={isMyMove ? me : null}
            lastMove={board.lastMove}
            isFlipped={me === 'b'}
            onMove={handleMove}
          />
        }
      >
        <SlowNote isWaiting={Boolean(sent) && !error} />
        {error && (
          <>
            <p role="alert">{getErrorText(error)}</p>
            <Button variant="plain" onClick={() => send(sent)}>
              {ui.common.retry}
            </Button>
          </>
        )}
        {result && <Result result={result} onNext={() => onNext(result.next)} />}
      </PuzzleLayout>
    </div>
  );
}

// Рейтинг и сколько задач осталось до награды. change — на сколько изменился рейтинг
function Score({ rating, change, pack }) {
  const { ui, fill, plural, formatNumber } = useLocale();
  const t = ui.practice;
  const text = fill(t.pack, { done: pack.done, size: pack.size });
  return (
    <div className={styles.score}>
      <p>
        {ui.chess.rating}
        <strong>{formatNumber(rating)}</strong>
        {change !== undefined && (
          <bdi dir="ltr" className={change < 0 ? styles.bad : styles.good}>
            {change < 0 ? `−${-change}` : `+${change}`}
          </bdi>
        )}
      </p>
      <div>
        <ProgressBar percent={(pack.done / pack.size) * 100} label={text} />
        <small>
          {text}
          {'. '}
          {pack.reward > 0
            ? fill(t.reward, { diamonds: plural(pack.reward, ui.diamondCount) })
            : t.noReward}
        </small>
      </div>
    </div>
  );
}

function Result({ result: { themes, taskRating, diamonds, solution, solutionFen }, onNext }) {
  const locale = useLocale();
  const { ui, fill, plural, formatNumber } = locale;
  const t = ui.chess;
  return (
    <>
      {solution.length > 0 && (
        <p dir="ltr" className={styles.solution}>
          {getSans(solutionFen, solution).map((san) => translateSan(san, locale)).join('  ')}
        </p>
      )}
      {diamonds > 0 && (
        <p className={styles.good}>
          <bdi dir="ltr">+</bdi>
          {plural(diamonds, ui.diamondCount)}
        </p>
      )}
      <ul className={styles.themes}>
        {themes.map((theme) => (
          <li key={theme}>{t.themes[theme]}</li>
        ))}
      </ul>
      <p className={styles.soft}>{fill(t.taskRating, { rating: formatNumber(taskRating) })}</p>
      <Button onClick={onNext} autoFocus>
        {ui.practice.next}
      </Button>
    </>
  );
}

// Ходы решения в обычной записи: Фh7#
function getSans(fen, moves) {
  const chess = new Chess(fen);
  return moves.map((move) => chess.move(move).san);
}
