import { Chess } from 'chess.js';
import { useEffect, useMemo, useState } from 'react';
import { ChessBoard } from '@/components/lesson/ChessBoard';
import { Button } from '@/components/ui/Button';
import { useLocale } from '@/context/LocaleContext';
import { getKingInCheck, getMovesFrom, moveAnyone } from '@/lib/chess/rules';
import styles from './ChessSteps.module.css';
import { StepFrame } from './StepFrame';
import { useStepAnswer } from './useStepAnswer';

const ARROW_MS = 700; // пауза, чтобы рассмотреть позицию
const MOVE_MS = 900; // стрелку видно до хода
const NEXT_MS = 1600; // столько фигура едет и стоит до следующего хода

// «Смотри»: доска сама показывает ходы или все поля, куда может пойти фигура
export function WatchStep({ lessonId, number, step, onNext, onDone, onLost }) {
  const { ui } = useLocale();
  const t = ui.lesson.boardSteps;
  const { moves, show, marks } = step;
  const answer = useStepAnswer({ lessonId, number, path: 'answer', onDone, onLost });
  const fens = useMemo(
    () => moves.reduce((list, move) => [...list, moveAnyone(list.at(-1), move)], [step.fen]),
    [step.fen, moves],
  );
  const [shown, setShown] = useState({ done: 0, hasArrow: false }); // сколько ходов уже сделано
  const [run, setRun] = useState(0); // растёт, когда просят показать ещё раз

  useEffect(() => {
    setShown({ done: 0, hasArrow: false });
    const timers = moves.flatMap((_, i) => {
      const start = ARROW_MS + i * (MOVE_MS + NEXT_MS);
      return [
        setTimeout(() => setShown({ done: i, hasArrow: true }), start),
        setTimeout(() => setShown({ done: i + 1, hasArrow: true }), start + MOVE_MS),
      ];
    });
    return () => timers.forEach(clearTimeout);
  }, [moves, run]);

  const { done, hasArrow } = shown;
  const last = moves[done - 1];
  // Пока фигура стоит, стрелка ведёт к её следующему ходу, а потом остаётся у сделанного
  const isNext = hasArrow && done < moves.length && !(last && fens[done] === step.fen);
  const arrow = hasArrow ? (moves[done] && isNext ? moves[done] : last) : undefined;
  return (
    <StepFrame
      kind="watch"
      text={step.text}
      answer={answer}
      board={
        <ChessBoard
          fen={fens[done]}
          last={last ? [last.from, last.to] : []}
          marked={show && done === 0 ? [show] : []}
          targets={show && done === 0 ? getMovesFrom(step.fen, show) : []}
          circles={marks}
          arrow={arrow}
          moving={last}
          checked={getKingInCheck(new Chess(fens[done]))}
          hideTurn
        />
      }
    >
      <div className={styles.buttons}>
        <Button onClick={() => answer.send({}, ({ next }) => onNext(next))} disabled={answer.isBlocked}>
          {t.next}
        </Button>
        {moves.length > 0 && (
          <Button variant="plain" onClick={() => setRun(run + 1)}>
            {t.replay}
          </Button>
        )}
      </div>
    </StepFrame>
  );
}
