import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { UserAvatar } from '@/components/character/UserAvatar';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { ChessBoard } from '@/components/lesson/ChessBoard';
import { Dialog } from '@/components/ui/Dialog';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { BOTS } from '@/lib/chess/bot';
import { parseMove } from '@/lib/chess/match';
import { getKingInCheck, replay } from '@/lib/chess/rules';
import { PageState } from '../PageState';
import styles from './ChessHome.module.css';
import { MoveList } from './MoveList';

// Последние партии с компьютером и с друзьями. Нажатие открывает запись партии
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

// Соперник: герой-компьютер или ученик
function getName({ level, opponent }, ui) {
  return level ? ui.heroes[BOTS[level - 1].hero] : (opponent?.name ?? ui.chess.match.someone);
}

function Face({ game: { level, opponent } }) {
  if (!level) {
    return (
      <span className={styles.portrait}>
        <UserAvatar hero={opponent?.hero ?? 'book'} equipped={opponent?.equipped} />
      </span>
    );
  }
  const { hero } = BOTS[level - 1];
  return (
    <span className={styles.face} style={HERO_THEMES[hero]}>
      <Character hero={hero} decorative />
    </span>
  );
}

function GameRow({ game, onOpen }) {
  const { ui, formatDateTime } = useLocale();
  const t = ui.chess;
  const { outcome, reason, diamonds, at } = game;
  const reasons = { ...ui.cabinet.chessRoom.reasons, ...t.match.reasons };
  return (
    <button type="button" className={styles.game} onClick={onOpen}>
      <Face game={game} />
      <span className={styles.who}>
        <strong dir="auto">{getName(game, ui)}</strong>
        <small>{formatDateTime(at)}</small>
      </span>
      <span className={styles.end}>
        <strong className={styles[outcome]}>{t.outcomes[outcome]}</strong>
        <small>
          {diamonds > 0 ? <bdi dir="ltr">+{diamonds} 💎</bdi> : reasons[reason]}
        </small>
      </span>
    </button>
  );
}

function GameReplay({ game, onClose }) {
  const { ui } = useLocale();
  const moves = game.moves.map(parseMove);
  const [view, setView] = useState(moves.length);
  const [isFlipped, setIsFlipped] = useState(game.color === 'b');
  const shown = replay(moves.slice(0, view));
  const last = moves[view - 1];
  return (
    <Dialog title={`${getName(game, ui)} · ${ui.chess.outcomes[game.outcome]}`} onClose={onClose}>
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
