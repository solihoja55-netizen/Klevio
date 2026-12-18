import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { getWear } from '@/components/character/getWear';
import { HEROES } from '@/components/character/heroes';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { useAuth } from '@/context/AuthContext';
import { useCabinet } from '@/context/CabinetContext';
import { api } from '@/lib/api';
import ru from '@/locales/ru.json';
import styles from './HeroPicker.module.css';

// 10 героев. Купленные вещи переходят к новому герою вместе с учеником
export function HeroPicker() {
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
      showToast(error.message);
    } finally {
      setSending(null);
    }
  }

  return (
    <div className={styles.heroes} role="group" aria-label={ru.profile.hero}>
      {Object.keys(HEROES).map((hero) => (
        <button
          key={hero}
          type="button"
          className={styles.hero}
          style={HERO_THEMES[hero]}
          aria-pressed={hero === (sending ?? user.hero)}
          aria-label={ru.heroes[hero]}
          title={ru.heroes[hero]}
          disabled={sending !== null}
          onClick={() => choose(hero)}
        >
          <Character hero={hero} wear={hero === user.hero ? getWear(user.equipped) : {}} decorative />
        </button>
      ))}
    </div>
  );
}
