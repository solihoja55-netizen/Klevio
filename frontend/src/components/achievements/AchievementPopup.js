import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { api } from '@/lib/api';
import { AchievementBadge } from './AchievementBadge';
import styles from './AchievementPopup.module.css';
import { getTitle } from './getTitle';

const SHOW_MS = 9000;

// «Новое достижение!» со значком. Несколько новых показываем по очереди
export function AchievementPopup() {
  const { ui } = useLocale();
  const { freshAchievements } = useCabinet();
  const { refreshUser } = useAuth();
  const [queue, setQueue] = useState([]);
  const known = useRef(new Set()); // уже стояли в очереди: сервер мог ещё не узнать, что их показали
  const [item = null] = queue;

  useEffect(() => {
    const added = (freshAchievements ?? []).filter(({ key }) => !known.current.has(key));
    if (added.length > 0) {
      added.forEach(({ key }) => known.current.add(key));
      setQueue((old) => [...old, ...added]);
      refreshUser(); // за значок пришли алмазы
    }
  }, [freshAchievements, refreshUser]);

  const showNext = () => setQueue(([, ...rest]) => rest);
  useEffect(() => {
    if (!item) {
      return undefined;
    }
    // Не дошло — покажем ещё раз при следующем заходе, ничего страшного
    api('POST', '/users/me/achievements/seen', { keys: [item.key] }).catch(() => {});
    const timer = setTimeout(showNext, SHOW_MS);
    return () => clearTimeout(timer);
  }, [item]);

  // Блок есть всегда: программа чтения экрана замечает только новый текст внутри него
  return (
    <div className={styles.place} role="status">
      {item && (
        <div key={item.key} className={styles.popup}>
          <AchievementBadge item={item} className={styles.badge} />
          <Text item={item} />
          <button type="button" className={styles.close} onClick={showNext} aria-label={ui.common.close}>
            <span aria-hidden="true">×</span>
          </button>
        </div>
      )}
    </div>
  );
}

function Text({ item }) {
  const locale = useLocale();
  const { ui, fill, plural } = locale;
  const t = ui.achievements;
  return (
    <div className={styles.text}>
      <strong>{t.new}</strong>
      <p>{getTitle(item, locale)}</p>
      {item.reward > 0 && (
        <p>{fill(ui.practice.reward, { diamonds: plural(item.reward, ui.diamondCount) })}</p>
      )}
      <Link href="/learn/achievements">{t.all}</Link>
    </div>
  );
}
