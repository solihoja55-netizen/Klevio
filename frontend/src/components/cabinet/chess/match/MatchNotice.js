import { Button } from '@/components/ui/Button';
import { useLocale } from '@/context/LocaleContext';
import { formatTime } from '../PlayerLine';
import styles from './Match.module.css';

// Соперник ушёл. В партии без часов об этом говорим, только когда победу уже можно забрать
function getAwayText({ claimWait, isRivalHere, clocks }, { ui, fill }) {
  const t = ui.chess.match;
  if (claimWait === null) {
    return null;
  }
  if (claimWait === 0) {
    return t.canClaim;
  }
  return clocks && !isRivalHere ? fill(t.away, { time: formatTime(claimWait) }) : null;
}

// Просьбы соперника и свои, на которые ещё нет ответа
function getAskText({ drawBy, rematchBy, canRematch }, ui) {
  const t = ui.chess.match;
  if (drawBy) {
    return drawBy === 'me' ? t.drawSent : t.drawAsked;
  }
  if (rematchBy && canRematch) {
    return rematchBy === 'me' ? t.rematchSent : t.wantsRematch;
  }
  return null;
}

// То, на что нужно ответить: просьбы, уход соперника, потеря связи.
// Стоит сразу под доской, чтобы на телефоне не пришлось листать
export function MatchNotice({ party: { match, act, isSending, isLost, actionError } }) {
  const locale = useLocale();
  const { ui, getErrorText } = locale;
  const t = ui.chess.match;
  const ask = getAskText(match, ui);
  const away = getAwayText(match, locale);
  return (
    <>
      {/* Блок есть всегда: программа чтения экрана замечает только новый текст внутри него */}
      <div role="status">
        {ask && <p className={styles.ask}>{ask}</p>}
        {isLost && <p className={styles.error}>{t.lost}</p>}
      </div>
      {match.drawBy === 'rival' && (
        <div className={styles.buttons}>
          <Button onClick={() => act('acceptDraw')} disabled={isSending}>
            {t.acceptDraw}
          </Button>
          <Button variant="plain" onClick={() => act('declineDraw')} disabled={isSending}>
            {t.declineDraw}
          </Button>
        </div>
      )}
      {away && <p className={styles.ask}>{away}</p>}
      {match.claimWait === 0 && (
        <Button onClick={() => act('claim')} disabled={isSending}>
          {t.claim}
        </Button>
      )}
      {actionError && (
        <p className={styles.error} role="alert">
          {getErrorText(actionError)}
        </p>
      )}
    </>
  );
}
