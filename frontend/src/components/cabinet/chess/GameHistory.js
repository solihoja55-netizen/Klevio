import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { ChessBoard } from '@/components/lesson/ChessBoard';
import { Dialog } from '@/components/ui/Dialog';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { BOTS } from '@/lib/chess/bot';
import { getKingInCheck, replay } from '@/lib/chess/rules';
import { PageState } from '../PageState';
import styles from './ChessHome.module.css';
import { MoveList } from './MoveList';

// Последние партии с компьютером. Нажатие открывает запись партии
export function GameHistory() {
  const { ui } = useLocale();
  const state = useApi('/chess/games');
  const [opened, setOpened] = useState(null);
  return (
    <PageState state={state}>
      {(games) =>
        games.length === 0 ? (
          <p className={styles.soft}>{ui.chess.noGames}</p>
        ) : (
          <>
            <ul className={styles.games}>
              {games.map((game) => (
                <li key={game._id}>
                  <GameRow game={game} onOpen={() => setOpened(game)} />
                </li>
              ))}
            </ul>
            {opened && <GameReplay game={opened} onClose={() => setOpened(null)} />}
          </>
        )
      }
    </PageState>
  );
}

function GameRow({ game: { level, outcome, reason, diamonds, at }, onOpen }) {
  const { ui, formatDateTime } = useLocale();
  const t = ui.chess;
  const { hero } = BOTS[level - 1];
  return (
    <button type="button" className={styles.game} onClick={onOpen}>
      <span className={styles.face} style={HERO_THEMES[hero]}>
        <Character hero={hero} decorative />
      </span>
      <span className={styles.who}>
        <strong>{ui.heroes[hero]}</strong>
        <small>{formatDateTime(at)}</small>
      </span>
      <span className={styles.end}>
        <strong className={styles[outcome]}>{t.outcomes[outcome]}</strong>
        <small>
          {diamonds > 0 ? <bdi dir="ltr">+{diamonds} 💎</bdi> : ui.cabinet.chessRoom.reasons[reason]}
        </small>
      </span>
    </button>
  );
}

function GameReplay({ game, onClose }) {
  const { ui } = useLocale();
  const moves = game.moves.map((move) => ({
    from: move.slice(0, 2),
    to: move.slice(2, 4),
    promotion: move[4],
  }));
  const [view, setView] = useState(moves.length);
  const [isFlipped, setIsFlipped] = useState(game.color === 'b');
  const shown = replay(moves.slice(0, view));
  const last = moves[view - 1];
  return (
    <Dialog title={`${ui.heroes[BOTS[game.level - 1].hero]} · ${ui.chess.outcomes[game.outcome]}`} onClose={onClose}>
      <div className={styles.replay}>
        <ChessBoard
          fen={shown.fen()}
          last={last ? [last.from, last.to] : []}
          checked={getKingInCheck(shown)}
          isFlipped={isFlipped}
          hideTurn
        />
      </div>
      <MoveList chess={replay(moves)} view={view} onView={setView} onTurn={() => setIsFlipped(!isFlipped)} />
    </Dialog>
  );
}
