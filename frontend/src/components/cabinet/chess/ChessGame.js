import { useState } from 'react';
import { ChessBoard } from '@/components/lesson/ChessBoard';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useChessGame } from '@/hooks/useChessGame';
import { findMove } from '@/lib/chess/bot';
import { getKingInCheck, replay } from '@/lib/chess/rules';
import styles from './Chess.module.css';
import { GameSetup } from './GameSetup';
import { GameTalk } from './GameTalk';
import { MoveList } from './MoveList';
import { PlayerRow } from './PlayerRow';
import { PromotionDialog } from './PromotionDialog';

// mode: bot (с компьютером) или friend (вдвоём на одном экране)
export function ChessGame({ mode }) {
  const { ui } = useLocale();
  const t = ui.cabinet.chessRoom;
  const { user, showToast } = useCabinet();
  const party = useChessGame(user._id, mode);
  const { settings, game, chess, result, isThinking, canMove } = party;

  const [selected, setSelected] = useState(null); // поле выбранной фигуры
  const [view, setView] = useState(null); // после какого хода показать доску, null — как сейчас
  const [hint, setHint] = useState([]);
  const [isTurned, setIsTurned] = useState(false); // доску повернули кнопкой
  const [isResigning, setIsResigning] = useState(false);
  const [promotion, setPromotion] = useState(null); // ход пешки { from, to }, ждём выбор фигуры

  const moves = game?.moves ?? [];
  const shown = view === null ? chess : replay(moves.slice(0, view));
  const last = moves[(view ?? moves.length) - 1];
  const targets = selected && canMove ? chess.moves({ square: selected, verbose: true }) : [];

  // Своя сторона внизу
  const isBlackBelow = mode === 'bot' && (game ? game.me : settings.side) === 'b';
  const isFlipped = isBlackBelow !== isTurned;

  // Выделена выбранная фигура, а пока её нет — последний ход
  let marked = last ? [last.from, last.to] : [];
  if (selected) {
    marked = [selected];
  }

  function changeView(number) {
    setSelected(null);
    setHint([]);
    setView(number);
  }

  function makeMove(move) {
    party.move(move);
    setPromotion(null);
    changeView(null);
  }

  function handleSquare({ name }) {
    if (!game) {
      showToast(t.pressPlay);
      return;
    }
    // Смотрели прошлые ходы: сначала возвращаемся к партии
    if (view !== null) {
      changeView(null);
      return;
    }
    if (!canMove) {
      return;
    }
    const target = targets.find(({ to }) => to === name);
    if (target?.promotion) {
      setPromotion({ from: selected, to: name });
    } else if (target) {
      makeMove({ from: selected, to: name });
    } else {
      const isMine = chess.get(name)?.color === chess.turn();
      setSelected(isMine && name !== selected ? name : null);
    }
  }

  function showHint() {
    const { from, to } = findMove(chess.fen());
    changeView(null);
    setHint([from, to]);
  }

  function handleUndo() {
    party.undo();
    changeView(null);
  }

  function handleResign() {
    party.resign();
    setIsResigning(false);
    changeView(null);
  }

  function handleNewGame() {
    party.close();
    setIsTurned(false);
    changeView(null);
  }

  const [top, bottom] = isFlipped ? ['w', 'b'] : ['b', 'w'];
  return (
    <div className={styles.layout}>
      <div className={styles.table}>
        <PlayerRow color={top} mode={mode} party={party} />
        <div className={styles.board}>
          <ChessBoard
            fen={shown.fen()}
            marked={marked}
            targets={targets.map(({ to }) => to)}
            hinted={hint}
            checked={getKingInCheck(shown)}
            onSquare={handleSquare}
            isFlipped={isFlipped}
            hideTurn
          />
        </div>
        <PlayerRow color={bottom} mode={mode} party={party} />
      </div>

      {game ? (
        <div>
          <div className={styles.panel}>
            <GameTalk mode={mode} party={party} hasHint={hint.length > 0} />
            <MoveList
              chess={chess}
              view={view ?? moves.length}
              // Позиция после последнего хода — это и есть партия сейчас
              onView={(number) => changeView(number === moves.length ? null : number)}
              onTurn={() => setIsTurned(!isTurned)}
            />
          </div>
          <div className={styles.row}>
            {result ? (
              <Button onClick={handleNewGame}>{t.newGame}</Button>
            ) : (
              <>
                {mode === 'bot' && (
                  <Button variant="plain" onClick={showHint} disabled={isThinking}>
                    {t.hint}
                  </Button>
                )}
                <Button variant="plain" onClick={handleUndo} disabled={!party.canUndo}>
                  {t.undo}
                </Button>
                <Button variant="plain" onClick={() => setIsResigning(true)}>
                  {t.resign}
                </Button>
              </>
            )}
          </div>
        </div>
      ) : (
        <GameSetup mode={mode} party={party} />
      )}

      {isResigning && (
        <Dialog title={t.resignTitle} onClose={() => setIsResigning(false)}>
          <p>{t.resignText}</p>
          <Button onClick={handleResign}>{t.resign}</Button>
        </Dialog>
      )}
      {promotion && (
        <PromotionDialog
          color={chess.turn()}
          onPick={(piece) => makeMove({ ...promotion, promotion: piece })}
          onClose={() => setPromotion(null)}
        />
      )}
    </div>
  );
}
