import { useState } from 'react';
import { useLocale } from '@/context/LocaleContext';
import { useEveryMinute } from '@/hooks/useEveryMinute';
import { NavIcon } from './navIcons';
import { QuestItem, Reward } from './QuestItem';
import styles from './QuestList.module.css';

const MINUTE_MS = 60 * 1000;

// Задания дня и бонус за все. set — ответ сервера, null: сегодня предложить нечего
export function QuestList({ set, onNewDay }) {
  const { ui } = useLocale();
  const t = ui.quests;
  if (!set) {
    return <p>{t.empty}</p>;
  }
  return (
    <>
      <ul className={styles.list}>
        {set.quests.map((quest) => (
          <QuestItem key={quest._id} quest={quest} />
        ))}
      </ul>
      <div className={`${styles.bonus} ${set.bonus.isDone ? styles.done : ''}`}>
        <NavIcon name="top" className={styles.icon} />
        <span className={styles.title}>{t.bonus}</span>
        <Reward amount={set.bonus.amount} isDone={set.bonus.isDone} />
      </div>
      <TimeLeft until={set.nextAt} onEnd={onNewDay} />
    </>
  );
}

// «Новые задания через 5 ч 20 мин». Когда время вышло, просит новые
export function TimeLeft({ until, onEnd }) {
  const { ui, fill } = useLocale();
  const [now, setNow] = useState(Date.now);
  useEveryMinute(() => {
    setNow(Date.now());
    if (Date.now() >= Date.parse(until)) {
      onEnd();
    }
  });

  const minutes = Math.max(0, Math.ceil((Date.parse(until) - now) / MINUTE_MS));
  return (
    <p className={styles.next}>
      {fill(ui.quests.next, { hours: Math.floor(minutes / 60), minutes: minutes % 60 })}
    </p>
  );
}
