import { Character } from '@/components/character/Character';
import { useLocale } from '@/context/LocaleContext';
import { BOTS } from '@/lib/chess/bot';
import styles from './Chess.module.css';

function getResultText({ game, result: { reason, loser } }, mode, locale) {
  const { ui } = locale;
  const t = ui.cabinet.chessRoom;
  let title = t.draw;
  if (loser && mode === 'friend') {
    title = t.lost[loser];
  } else if (loser) {
    title = loser === game.me ? t.youLost : t.youWon;
  }
  return `${title} ${t.reasons[reason]}`;
}

function getText(party, mode, locale) {
  const { ui, fill } = locale;
  const t = ui.cabinet.chessRoom;
  const { chess, game, result, isThinking, isHintLoading, hint } = party;
  if (result) {
    return getResultText(party, mode, locale);
  }
  if (isThinking || isHintLoading) {
    return t.thinking;
  }
  if (hint) {
    return t.hintText;
  }
  if (mode === 'bot' && game.moves.length === 0) {
    return t.hello;
  }
  const turn = mode === 'friend' ? ui.lesson.turn[chess.turn()] : t.yourTurn;
  if (chess.isCheck()) {
    return `${t.check} ${turn}`;
  }
  const last = chess.history({ verbose: true }).at(-1);
  if (mode === 'bot' && last.captured) {
    return fill(t.botTook, { piece: ui.lesson.pieces[last.captured] });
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
export function GameTalk({ mode, party }) {
  const locale = useLocale();
  return (
    <div className={styles.talk}>
      <Character
        hero={mode === 'bot' ? BOTS[party.settings.bot].hero : 'queen'}
        state={getState(party, mode)}
        className={styles.hero}
        decorative
      />
      <p role="status">{getText(party, mode, locale)}</p>
    </div>
  );
}
