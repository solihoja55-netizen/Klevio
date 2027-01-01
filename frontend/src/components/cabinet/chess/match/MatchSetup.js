import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { SlowNote } from '@/components/ui/SlowNote';
import { useLocale } from '@/context/LocaleContext';
import { api } from '@/lib/api';
import { getMatchPath, getTimeName, MATCH_TIMES } from '@/lib/chess/match';
import { Choice, SIDES } from '../Choice';
import styles from './Match.module.css';

// Новая партия с другом: цвет и время. Сервер создаст приглашение, дальше — страница со ссылкой
export function MatchSetup() {
  const { ui, getErrorText } = useLocale();
  const t = ui.chess.match;
  const room = ui.cabinet.chessRoom;
  const router = useRouter();
  const [side, setSide] = useState('random');
  const [time, setTime] = useState('10');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);

  async function handleCreate() {
    setIsSending(true);
    setError(null);
    try {
      const { data } = await api('POST', '/chess/matches', { side, time });
      router.push(getMatchPath(data.code));
    } catch (failure) {
      setError(failure);
      setIsSending(false);
    }
  }

  return (
    <div className={styles.card}>
      <p>{t.setupText}</p>
      <Choice
        title={room.side}
        items={SIDES.map((value) => ({ value, text: room.sides[value] }))}
        value={side}
        onChange={setSide}
      />
      <Choice
        title={room.time}
        columns={2}
        items={MATCH_TIMES.map((value) => ({ value, text: getTimeName(value, ui) }))}
        value={time}
        onChange={setTime}
      />
      <Button onClick={handleCreate} disabled={isSending}>
        {t.create}
      </Button>
      <SlowNote isWaiting={isSending} />
      {error && (
        <p className={styles.error} role="alert">
          {getErrorText(error)}
        </p>
      )}
    </div>
  );
}
