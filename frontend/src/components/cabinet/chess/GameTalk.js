import { Character } from '@/components/character/Character';
import { BOTS } from '@/lib/chess/bot';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './Chess.module.css';

const t = ru.cabinet.chessRoom;

function getResultText({ game, result: { reason, loser } }, mode) {
  let title = t.draw;
  if (loser && mode === 'friend') {
    title = t.lost[loser];
  } else if (loser) {
    title = loser === game.me ? t.youLost : t.youWon;
  }
  return `${title} ${t.reasons[reason]}`;
}

function getText(party, mode, hasHint) {
  const { chess, game, result, isThinking } = party;
  if (result) {
    return getResultText(party, mode);
  }
  if (isThinking) {
    return t.thinking;
  }
  if (hasHint) {
    return t.hintText;
  }
  if (mode === 'bot' && game.moves.length === 0) {
    return t.hello;
  }
  const turn = mode === 'friend' ? ru.lesson.turn[chess.turn()] : t.yourTurn;
  if (chess.isCheck()) {
    return `${t.check} ${turn}`;
  }
  const last = chess.history({ verbose: true }).at(-1);
  if (mode === 'bot' && last.captured) {
    return fill(t.botTook, { piece: ru.lesson.pieces[last.captured] });
  }
  return turn;
}

// Соперник радуется, когда выиграл, и грустит, когда проиграл
function getState({ game, result, isThinking }, mode) {
  if (result?.loser) {
    return mode === 'friend' || result.loser === game.me ? 'win' : 'sad';
  }
  return isThinking ? 'talking' : 'idle';
}

// Что происходит в партии, словами соперника
export function GameTalk({ mode, party, hasHint }) {
  return (
    <div className={styles.talk}>
      <Character
        hero={mode === 'bot' ? BOTS[party.settings.bot].hero : 'queen'}
        state={getState(party, mode)}
        className={styles.hero}
        decorative
      />
      <p role="status">{getText(party, mode, hasHint)}</p>
    </div>
  );
}
