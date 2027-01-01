import { useState } from 'react';
import { PlayBoard } from '@/components/chess/PlayBoard';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useChessGame } from '@/hooks/useChessGame';
import { replay } from '@/lib/chess/rules';
import styles from './Chess.module.css';
import { GameSetup } from './GameSetup';
import { GameTalk } from './GameTalk';
import { MoveList } from './MoveList';
import { PlayerRow } from './PlayerRow';
import { SavedGame } from './SavedGame';

// mode: bot (с компьютером) или friend (вдвоём на одном экране)
export function ChessGame({ mode }) {
  const { ui } = useLocale();
  const t = ui.cabinet.chessRoom;
  const { user, showToast, refreshRewards } = useCabinet();
  const party = useChessGame(user._id, mode, ({ outcome }) => outcome === 'win' && refreshRewards());
  const { settings, game, chess, result, canMove, hint, hintsLeft } = party;

  const [view, setView] = useState(null); // после какого хода показать доску, null — как сейчас
  const [isTurned, setIsTurned] = useState(false); // доску повернули кнопкой
  const [isResigning, setIsResigning] = useState(false);

  const moves = game?.moves ?? [];
  const shown = view === null ? chess : replay(moves.slice(0, view));

  // Своя сторона внизу
  const isBlackBelow = mode === 'bot' && (game ? game.me : settings.side) === 'b';
  const isFlipped = isBlackBelow !== isTurned;

  function handleMove(move) {
    party.move(move);
    setView(null);
  }

  function handleBlocked() {
    if (!game) {
      showToast(t.pressPlay);
    }
    setView(null); // смотрели прошлые ходы: возвращаемся к партии
  }

  function handleHint() {
    setView(null);
    party.askHint();
  }

  function handleUndo() {
    party.undo();
    setView(null);
  }

  function handleResign() {
    party.resign();
    setIsResigning(false);
    setView(null);
  }

  function handleNewGame() {
    party.close();
    setIsTurned(false);
    setView(null);
  }

  const [top, bottom] = isFlipped ? ['w', 'b'] : ['b', 'w'];
  return (
    <div className={styles.layout}>
      <div className={styles.table}>
        <PlayerRow color={top} mode={mode} party={party} />
        <div className={styles.board}>
          <PlayBoard
            chess={shown}
            color={canMove && view === null ? chess.turn() : null}
            lastMove={moves[(view ?? moves.length) - 1]}
            hinted={hint && view === null ? [hint.from, hint.to] : []}
            onMove={handleMove}
            onBlocked={handleBlocked}
            isFlipped={isFlipped}
          />
        </div>
        <PlayerRow color={bottom} mode={mode} party={party} />
      </div>

      {game ? (
        <div>
          <div className={styles.panel}>
            <GameTalk mode={mode} party={party} />
            {mode === 'bot' && result && <SavedGame party={party} />}
            <MoveList
              chess={chess}
              view={view ?? moves.length}
              // Позиция после последнего хода — это и есть партия сейчас
              onView={(number) => setView(number === moves.length ? null : number)}
              onTurn={() => setIsTurned(!isTurned)}
            />
          </div>
          <div className={styles.row}>
            {result ? (
              <Button onClick={handleNewGame}>{t.newGame}</Button>
            ) : (
              <>
                {mode === 'bot' && (
                  <Button variant="plain" onClick={handleHint} disabled={!party.canHint}>
                    {t.hint} · {hintsLeft}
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
    </div>
  );
}
