import { Character } from '@/components/character/Character';
import { getWear } from '@/components/character/getWear';
import { useLocale } from '@/context/LocaleContext';
import styles from '../Chess.module.css';

function getResultText({ result: { reason, loser }, color }, ui) {
  const t = ui.cabinet.chessRoom;
  const reasons = { ...t.reasons, ...ui.chess.match.reasons };
  let title = t.draw;
  if (loser) {
    title = loser === color ? t.youLost : t.youWon;
  }
  return `${title} ${reasons[reason]}`;
}

function getText(match, chess, ui) {
  const t = ui.cabinet.chessRoom;
  if (match.result) {
    return getResultText(match, ui);
  }
  const turn = chess.turn() === match.color ? t.yourTurn : ui.chess.match.rivalTurn;
  return chess.isCheck() ? `${t.check} ${turn}` : turn;
}

function getState({ result, color }) {
  if (!result?.loser) {
    return 'idle';
  }
  return result.loser === color ? 'win' : 'sad';
}

// Что происходит в партии. Герой — соперника
export function MatchTalk({ match, chess }) {
  const { ui } = useLocale();
  const { hero, equipped } = match.rival;
  return (
    <div className={styles.talk}>
      <Character
        hero={hero}
        state={getState(match)}
        wear={getWear(equipped)}
        className={styles.hero}
        decorative
      />
      <p role="status">{getText(match, chess, ui)}</p>
    </div>
  );
}
