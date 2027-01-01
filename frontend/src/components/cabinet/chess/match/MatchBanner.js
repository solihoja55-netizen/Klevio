import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Character } from '@/components/character/Character';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { useEveryMinute } from '@/hooks/useEveryMinute';
import { getMatchPath } from '@/lib/chess/match';
import { isMatchPath } from '@/lib/safePath';
import styles from './MatchBanner.module.css';

const MOVE_MS = 3000;

// Плашка кабинета в любом курсе: в партии с другом ваш ход или соперник зовёт на реванш.
// Пока открыта сама партия, её нет и сервер она не спрашивает.
// Обновляется раз в минуту и при переходе на другую страницу. Не загрузилась — не показываем
export function MatchBanner() {
  const { ui, fill, formatNumber } = useLocale();
  const t = ui.chess.match;
  const pathname = usePathname();
  const isPlaying = isMatchPath(pathname);
  const { data, refresh } = useApi(isPlaying ? null : '/chess/matches');
  useEveryMinute(refresh);
  const isLoaded = data !== null;
  useEffect(() => {
    if (isLoaded) {
      refresh(); // в первый раз useApi загрузит сам
    }
  }, [pathname, refresh]);

  // Сходили и сразу ушли со страницы: сервер мог ещё не записать ход, поэтому спросим ещё раз
  const wasPlaying = useRef(false);
  useEffect(() => {
    const isLeft = wasPlaying.current && !isPlaying;
    wasPlaying.current = isPlaying;
    if (!isLeft) {
      return undefined;
    }
    const timer = setTimeout(refresh, MOVE_MS);
    return () => clearTimeout(timer);
  }, [isPlaying, refresh]);

  const waiting = data?.filter(({ status, isMyTurn }) => status === 'finished' || isMyTurn) ?? [];
  const [first] = waiting;
  const isMany = waiting.length > 1;
  const one = first?.status === 'finished' ? t.wantsRematch : t.bannerOne;
  return (
    // Блок есть всегда: программа чтения экрана замечает только новый текст внутри него
    <div role="status">
      {first && (
        <Link href={isMany ? '/learn/chess' : getMatchPath(first.code)} className={styles.banner}>
          <Character hero="queen" className={styles.hero} decorative />
          <span className={styles.text}>
            <strong>
              {isMany ? fill(t.bannerMany, { count: formatNumber(waiting.length) }) : one}
            </strong>
            {!isMany && <small dir="auto">{first.name ?? t.someone}</small>}
          </span>
          <span className="arrow" aria-hidden="true">
            →
          </span>
        </Link>
      )}
    </div>
  );
}
