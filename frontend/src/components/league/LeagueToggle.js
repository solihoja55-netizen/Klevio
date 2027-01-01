import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { api } from '@/lib/api';
import styles from './LeagueToggle.module.css';

// «Не участвовать в лигах» в профиле. Сохраняется сразу
export function LeagueToggle() {
  const { ui, getErrorText } = useLocale();
  const t = ui.league;
  const { updateUser } = useAuth();
  const { user, league, showToast } = useCabinet();
  const [isSending, setIsSending] = useState(false);

  async function handleChange(event) {
    setIsSending(true);
    try {
      const { data } = await api('PATCH', '/users/me', { isLeagueHidden: event.target.checked });
      updateUser(data);
      await league.refresh(); // значок в шапке появится или исчезнет
    } catch (error) {
      showToast(getErrorText(error));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <label className={styles.toggle}>
      <input
        type="checkbox"
        checked={user.isLeagueHidden}
        disabled={isSending}
        onChange={handleChange}
      />
      <span>
        <b>{t.hide}</b>
        <small>{t.hideText}</small>
      </span>
    </label>
  );
}
