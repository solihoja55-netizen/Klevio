import { useRef, useState } from 'react';
import { ChessBoard } from '@/components/lesson/ChessBoard';
import { getKingInCheck } from '@/lib/chess/rules';
import { PromotionDialog } from './PromotionDialog';

const DRAG_FROM = 6; // на сколько пикселей сдвинуть палец, чтобы это было перетаскивание, а не нажатие

// Доска, на которой ходят: нажатием на фигуру и поле или перетаскиванием.
// chess — позиция, color — чьи фигуры можно двигать, null — никакие,
// lastMove — прошлый ход { from, to }, hinted — поля подсказки.
// circles, arrow, moving — как у ChessBoard.
// onMove({ from, to, promotion }) — ход по правилам,
// onNote(name, move) — что произошло: start, selected, notYours или illegal (тогда есть и ход),
// onBlocked — нажали, когда ходить нельзя
export function PlayBoard({
  chess,
  color,
  lastMove,
  hinted,
  circles,
  arrow,
  moving,
  isFlipped,
  onMove,
  onNote = () => {},
  onBlocked = () => {},
}) {
  const fen = chess.fen();
  const [choice, setChoice] = useState(null); // { fen, name } выбранной фигуры
  const [promotion, setPromotion] = useState(null); // ход пешки { from, to }, ждём выбор фигуры
  const drag = useRef(null);

  const canMove = Boolean(color) && chess.turn() === color;
  // Позиция сменилась — выбор уже не действует
  const selected = canMove && choice?.fen === fen ? choice.name : null;
  const targets = selected ? chess.moves({ square: selected, verbose: true }) : [];
  const isMine = (name) => canMove && chess.get(name)?.color === color;

  function select(name) {
    setChoice(name && { fen, name });
    onNote(name ? 'selected' : 'start');
  }

  function go(from, to) {
    const found = chess.moves({ square: from, verbose: true }).find((move) => move.to === to);
    setChoice(null);
    if (!found) {
      onNote('illegal', { from, to });
    } else if (found.promotion) {
      setPromotion({ from, to });
    } else {
      onMove({ from, to });
    }
  }

  function handleSquare({ name }) {
    if (!canMove) {
      onBlocked();
    } else if (isMine(name)) {
      select(name === selected ? null : name); // второе нажатие отменяет выбор
    } else if (selected) {
      go(selected, name);
    } else {
      onNote('notYours');
    }
  }

  // Двигаем саму фигуру, без React: так она не отстаёт от пальца
  function handleDown(event) {
    const square = event.target.closest('[data-square]');
    if (event.button === 0 && square && isMine(square.dataset.square)) {
      drag.current = { square, x: event.clientX, y: event.clientY, isMoving: false };
    }
  }

  function handleMove(event) {
    const now = drag.current;
    if (!now) {
      return;
    }
    const x = event.clientX - now.x;
    const y = event.clientY - now.y;
    if (!now.isMoving) {
      if (Math.hypot(x, y) < DRAG_FROM) {
        return;
      }
      now.isMoving = true;
      event.currentTarget.setPointerCapture(event.pointerId); // и нажатие на поле уже не сработает
      select(now.square.dataset.square);
      now.square.style.zIndex = 2;
    }
    now.square.querySelector('svg').style.transform = `translate(${x}px, ${y}px) scale(1.15)`;
  }

  function finishDrag() {
    const now = drag.current;
    drag.current = null;
    if (!now?.isMoving) {
      return null;
    }
    now.square.style.zIndex = '';
    now.square.querySelector('svg')?.style.removeProperty('transform');
    return now.square.dataset.square;
  }

  function handleUp({ clientX, clientY }) {
    const from = finishDrag();
    const to = document.elementFromPoint(clientX, clientY)?.closest('[data-square]')?.dataset.square;
    // Вернули на место или унесли за доску: фигура остаётся выбранной
    if (from && to && from !== to) {
      go(from, to);
    }
  }

  return (
    <div
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={finishDrag}
    >
      <ChessBoard
        fen={fen}
        marked={selected ? [selected] : []}
        last={lastMove ? [lastMove.from, lastMove.to] : []}
        targets={targets.map(({ to }) => to)}
        hinted={hinted}
        circles={circles}
        arrow={arrow}
        moving={moving}
        checked={getKingInCheck(chess)}
        movable={canMove ? color : null}
        onSquare={handleSquare}
        isFlipped={isFlipped}
        hideTurn
      />
      {promotion && (
        <PromotionDialog
          color={color}
          onPick={(piece) => {
            setPromotion(null);
            onMove({ ...promotion, promotion: piece });
          }}
          onClose={() => setPromotion(null)}
        />
      )}
    </div>
  );
}
