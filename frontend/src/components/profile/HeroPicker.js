import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { getWear } from '@/components/character/getWear';
import { HEROES } from '@/components/character/heroes';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { useAuth } from '@/context/AuthContext';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { api } from '@/lib/api';
import styles from './HeroPicker.module.css';

// 10 героев. Купленные вещи переходят к новому герою вместе с учеником
export function HeroPicker() {
  const { ui, getErrorText } = useLocale();
  const { updateUser } = useAuth();
  const { user, showToast } = useCabinet();
  const [sending, setSending] = useState(null); // герой, которого сейчас сохраняем

  async function choose(hero) {
    if (hero === user.hero) {
      return;
    }
    setSending(hero);
    try {
      const { data } = await api('PATCH', '/users/me', { hero });
      updateUser(data);
    } catch (error) {
      showToast(getErrorText(error));
    } finally {
      setSending(null);
    }
  }

  return (
    <div className={styles.heroes} role="group" aria-label={ui.profile.hero}>
      {Object.keys(HEROES).map((hero) => (
        <button
          key={hero}
          type="button"
          className={styles.hero}
          style={HERO_THEMES[hero]}
          aria-pressed={hero === (sending ?? user.hero)}
          aria-label={ui.heroes[hero]}
          title={ui.heroes[hero]}
          disabled={sending !== null}
          onClick={() => choose(hero)}
        >
          <Character hero={hero} wear={hero === user.hero ? getWear(user.equipped) : {}} decorative />
        </button>
      ))}
    </div>
  );
}
