import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { api } from '@/lib/api';
import { getMatchPath } from '@/lib/chess/match';
import styles from './Match.module.css';
import { MatchTerms } from './MatchTerms';

// Своё приглашение: ссылка для друга. Как только он примет, на этой же странице начнётся партия
export function MatchInvite({ invite }) {
  const { ui, fill, formatDateTime, getErrorText } = useLocale();
  const t = ui.chess.match;
  const { showToast } = useCabinet();
  const router = useRouter();
  const linkRef = useRef(null);
  const [link, setLink] = useState(''); // адрес сайта знает только браузер
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => setLink(window.location.origin + getMatchPath(invite.code)), [invite.code]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(link);
      showToast(t.copied);
    } catch {
      linkRef.current.querySelector('input').select(); // браузер не разрешил: пусть скопирует сам
    }
  }

  async function handleCancel() {
    setIsSending(true);
    setError(null);
    try {
      await api('DELETE', `/chess/matches/${invite.code}`);
      router.replace('/learn/chess');
    } catch (failure) {
      setError(failure);
      setIsSending(false);
    }
  }

  const share = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(t.shareText)}`;
  return (
    <div className={styles.card}>
      <h2>{t.inviteTitle}</h2>
      <p>{fill(t.inviteText, { date: formatDateTime(invite.inviteUntil) })}</p>
      <div ref={linkRef} className={styles.link}>
        <Input
          label={t.inviteTitle}
          hideLabel
          value={link}
          dir="ltr"
          readOnly
          onFocus={(event) => event.target.select()}
        />
      </div>
      <div className={styles.buttons}>
        <Button onClick={handleCopy}>{t.copy}</Button>
        <Button href={share} target="_blank" rel="noopener noreferrer">
          {t.share}
        </Button>
      </div>
      <MatchTerms side={invite.side} time={invite.time} />
      <p className={styles.waiting} role="status">
        {t.waiting}
      </p>
      <Button variant="plain" onClick={handleCancel} disabled={isSending}>
        {t.cancel}
      </Button>
      {error && (
        <p className={styles.error} role="alert">
          {getErrorText(error)}
        </p>
      )}
    </div>
  );
}
