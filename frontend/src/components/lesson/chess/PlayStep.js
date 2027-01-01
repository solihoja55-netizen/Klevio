import { Chess } from 'chess.js';
import { useEffect, useState } from 'react';
import { PlayBoard } from '@/components/chess/PlayBoard';
import { Button } from '@/components/ui/Button';
import { useLocale } from '@/context/LocaleContext';
import { StepFrame } from './StepFrame';
import { useStepAnswer } from './useStepAnswer';

const REPLY_MS = 700; // пауза перед ответом соперника

function makeMove(fen, move) {
  const chess = new Chess(fen);
  chess.move(move);
  return chess.fen();
}

// «Теперь ты»: нужно сходить самому. Ошибка ничего не отнимает, фигура возвращается на место
export function PlayStep({ lessonId, number, step, onNext, onDone, onLost }) {
  const { ui } = useLocale();
  const t = ui.lesson.boardSteps;
  const [me] = useState(() => new Chess(step.fen).turn());
  const [board, setBoard] = useState({ fen: step.fen, lastMove: step.lastMove });
  const [reply, setReply] = useState(null); // ход соперника, который доска покажет после паузы
  const [played, setPlayed] = useState(step.played);
  const answer = useStepAnswer({ lessonId, number, path: 'move', onDone, onLost });
  const { response, isBlocked } = answer;
  const isSolved = response?.status === 'solved';

  useEffect(() => {
    if (!reply) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setBoard(({ fen }) => ({ fen: makeMove(fen, reply), lastMove: reply, moving: reply }));
      setReply(null);
    }, REPLY_MS);
    return () => clearTimeout(timer);
  }, [reply]);

  // Свой ход показываем сразу, не дожидаясь ответа
  function handleMove(move) {
    const before = { ...board, moving: undefined };
    setBoard({ fen: makeMove(board.fen, move), lastMove: move });
    answer.send({ played, ...move }, (data) => {
      if (data.status === 'right') {
        setPlayed(data.played);
        setReply(data.reply);
      } else if (data.status !== 'solved') {
        setBoard(before);
      }
    });
  }

  // Нажали туда, куда фигура не ходит. Для новичка это главная ошибка, её считает тоже сервер
  function handleNote(name, move) {
    if (name === 'illegal') {
      answer.send({ played, ...move });
    }
  }

  const isMyMove = !isBlocked && !isSolved && !reply;
  const right = isMyMove ? response?.answer : null; // третья ошибка: показываем, как ходить
  return (
    <StepFrame
      kind="play"
      text={step.text}
      hint={step.hint}
      answer={answer}
      board={
        <PlayBoard
          chess={new Chess(board.fen)}
          color={isMyMove ? me : null}
          lastMove={board.lastMove}
          circles={isSolved ? [] : step.marks}
          arrow={right ?? undefined}
          hinted={right ? [right.from, right.to] : undefined}
          moving={board.moving}
          isFlipped={me === 'b'}
          onMove={handleMove}
          onNote={handleNote}
        />
      }
    >
      {isSolved && (
        <Button onClick={() => onNext(response.next)} autoFocus>
          {t.next}
        </Button>
      )}
    </StepFrame>
  );
}
