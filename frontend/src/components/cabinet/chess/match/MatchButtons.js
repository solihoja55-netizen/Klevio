import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useLocale } from '@/context/LocaleContext';
import styles from '../Chess.module.css';

// Кнопки партии. Можно ли действие, решает сервер: здесь только показываем подходящие
export function MatchButtons({ party: { match, act, isSending } }) {
  const { ui } = useLocale();
  const t = ui.chess.match;
  const room = ui.cabinet.chessRoom;
  const [isResigning, setIsResigning] = useState(false);
  const { status, canOfferDraw, canRematch, rematchBy } = match;

  function handleResign() {
    setIsResigning(false);
    act('resign');
  }

  if (status === 'finished') {
    return (
      <div className={styles.row}>
        {canRematch && rematchBy !== 'me' && (
          <Button onClick={() => act('rematch')} disabled={isSending}>
            {t.rematch}
          </Button>
        )}
        <Button variant="plain" href="/learn/chess?tab=online">
          {room.newGame}
        </Button>
      </div>
    );
  }
  return (
    <div className={styles.row}>
      <Button variant="plain" onClick={() => act('offerDraw')} disabled={isSending || !canOfferDraw}>
        {t.offerDraw}
      </Button>
      <Button variant="plain" onClick={() => setIsResigning(true)} disabled={isSending}>
        {room.resign}
      </Button>
      {isResigning && (
        <Dialog title={room.resignTitle} onClose={() => setIsResigning(false)}>
          <p>{room.resignText}</p>
          <Button onClick={handleResign}>{room.resign}</Button>
        </Dialog>
      )}
    </div>
  );
}
