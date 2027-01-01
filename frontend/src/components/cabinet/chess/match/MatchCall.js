import { UserAvatar } from '@/components/character/UserAvatar';
import { Button } from '@/components/ui/Button';
import { SlowNote } from '@/components/ui/SlowNote';
import { useLocale } from '@/context/LocaleContext';
import styles from './Match.module.css';
import { MatchTerms } from './MatchTerms';

const OTHER = { w: 'b', b: 'w', random: 'random' };

// Приглашение от друга. О нём видно только имя, героя и рейтинг
export function MatchCall({ party: { match, accept, isSending, actionError } }) {
  const { ui, formatNumber, getErrorText } = useLocale();
  const t = ui.chess.match;
  const { name, hero, equipped, rating } = match.creator;
  return (
    <div className={styles.card}>
      <h2>{t.call}</h2>
      <div className={styles.person}>
        <span className={styles.avatar}>
          <UserAvatar hero={hero} equipped={equipped} />
        </span>
        <p>
          <strong dir="auto">{name ?? t.someone}</strong>
          {ui.chess.rating}: {formatNumber(rating)}
        </p>
      </div>
      <MatchTerms side={OTHER[match.side]} time={match.time} />
      <Button onClick={accept} disabled={isSending}>
        {t.accept}
      </Button>
      <SlowNote isWaiting={isSending} />
      {actionError && (
        <p className={styles.error} role="alert">
          {getErrorText(actionError)}
        </p>
      )}
    </div>
  );
}
