import { useRef } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { Panel } from '@/components/cabinet/Panel';
import { Button } from '@/components/ui/Button';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useStreak } from '@/context/StreakContext';
import { useAction } from '@/hooks/useAction';
import { api } from '@/lib/api';
import { withTimeZone } from '@/lib/timeZone';
import { Flame } from './Flame';
import { getHint } from './getHint';
import styles from './StreakCard.module.css';

// Карточка серии: сколько дней подряд, неделя, следующая награда и заморозки
export function StreakCard() {
  const { ui, fill, plural } = useLocale();
  const t = ui.streak;
  const days = (count) => plural(count, t.dayCount);

  return (
    <Panel title={t.title}>
      <PageState state={useStreak()}>
        {(streak) => (
          <>
            <div className={styles.head}>
              <span className={styles.flame}>
                <Flame isLit={streak.isTodayDone} />
              </span>
              <div>
                <strong className={styles.current}>{days(streak.current)}</strong>
                <small className={styles.soft}>{fill(t.best, { days: days(streak.best) })}</small>
              </div>
            </div>
            <p className={styles.text}>{getHint(streak, t)}</p>
            <Week week={streak.week} />
            <p className={styles.text}>
              {streak.nextReward
                ? fill(t.next, {
                    days: days(streak.nextReward.days),
                    diamonds: plural(streak.nextReward.amount, ui.diamondCount),
                  })
                : t.allDone}
            </p>
            <Freezes freezes={streak.freezes} />
          </>
        )}
      </PageState>
    </Panel>
  );
}

// Последние 7 дней, сегодня справа
function Week({ week }) {
  const { ui, formatDay, formatNumber } = useLocale();
  const t = ui.streak;
  return (
    <ul className={styles.week} aria-label={t.week}>
      {week.map(({ day, state }) => (
        <li key={day} title={`${formatDay(day)}: ${t.states[state]}`}>
          <span className={`${styles.mark} ${styles[state]}`} aria-hidden="true">
            {state === 'done' && <Flame isLit />}
            {state === 'frozen' && <Snowflake />}
          </span>
          <span aria-hidden="true">{formatNumber(Number(day.slice(-2)))}</span>
          <span className="visually-hidden">
            {formatDay(day)}: {t.states[state]}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Snowflake() {
  return (
    <svg className={styles.snowflake} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9 3.5l3 3 3-3M9 20.5l3-3 3 3" />
    </svg>
  );
}

function Freezes({ freezes: { count, max, price } }) {
  const { ui, fill, plural, getErrorText } = useLocale();
  const t = ui.streak;
  const { user, refresh, showToast } = useCabinet();
  const { isSending, run } = useAction();
  // Номер покупки. Ответ потерялся, и кнопку нажали снова — номер тот же,
  // и сервер не спишет алмазы второй раз
  const requestId = useRef(null);
  const lack = price - user.diamonds.balance;

  function buy() {
    return run(async () => {
      requestId.current ??= crypto.randomUUID();
      let message = t.bought;
      try {
        await api('POST', withTimeZone('/rewards/streak/freeze'), { requestId: requestId.current });
        requestId.current = null;
      } catch (error) {
        message = getErrorText(error);
      }
      await refresh(); // заморозку могли купить и в другой вкладке
      showToast(message);
    });
  }

  function renderAction() {
    if (count >= max) {
      return <p className={styles.soft}>{t.full}</p>;
    }
    if (lack > 0) {
      return <p className={styles.soft}>{plural(lack, ui.cabinet.shop.lack)}</p>;
    }
    return (
      <Button variant="plain" disabled={isSending} onClick={buy}>
        {isSending ? ui.cabinet.shop.buying : fill(t.buy, { diamonds: plural(price, ui.diamondCount) })}
      </Button>
    );
  }

  return (
    <div className={styles.freezes}>
      <span className={styles.freezeTitle}>
        <Snowflake /> {fill(t.freezes, { count, max })}
      </span>
      <p className={styles.soft}>{t.freezeText}</p>
      {renderAction()}
    </div>
  );
}
