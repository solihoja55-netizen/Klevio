import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/Tag';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { api } from '@/lib/api';
import { isChess } from '@/lib/chess/isChess';
import { NavIcon } from './navIcons';
import { PageState } from './PageState';
import { QuestList } from './QuestList';
import styles from './TaskList.module.css';

// Задания дня, а под ними ежедневная награда и шахматная задача.
// Нужны и на своей странице, и сбоку на «Учёбе»
export function TaskList() {
  const locale = useLocale();
  const { ui } = locale;
  const t = ui.cabinet.tasks;
  const { tasks, current, refresh } = useCabinet();
  // В курсе шахмат задача дня стоит первой на вкладке «Задачи», у остальных — на своей странице
  const puzzleHref = isChess(current?.course) ? '/learn?tab=puzzles' : '/learn/chess';

  return (
    <PageState state={tasks}>
      {({ quests, daily, puzzle }) => (
        <>
          <QuestList set={quests} onNewDay={refresh} />
          <h3 className={styles.also}>{ui.quests.also}</h3>
          <ul className={styles.list}>
            <Task icon="tasks" title={t.daily} text={getReward(daily.amount, locale)} isDone={daily.isDone}>
              <DailyButton amount={daily.amount} />
            </Task>
            <Task icon="chess" title={t.puzzle} text={getReward(puzzle.amount, locale)} isDone={puzzle.isDone}>
              <Button variant="plain" href={puzzleHref}>
                {t.solve}
              </Button>
            </Task>
          </ul>
        </>
      )}
    </PageState>
  );
}

function getReward(amount, locale) {
  const { ui, fill, plural } = locale;
  const t = ui.cabinet.tasks;
  return fill(t.reward, { diamonds: plural(amount, ui.diamondCount) });
}

function Task({ icon, title, text, isDone, children }) {
  const { ui } = useLocale();
  const t = ui.cabinet.tasks;
  return (
    <li className={styles.task}>
      <NavIcon name={icon} className={styles.icon} />
      <span className={styles.title}>
        {title}
        <small>{text}</small>
      </span>
      {isDone ? <Tag tone="ok">{t.done}</Tag> : children}
    </li>
  );
}

// Двойное нажатие не страшно: вторую награду за день сервер не выдаст
function DailyButton({ amount }) {
  const { ui, fill, plural, getErrorText } = useLocale();
  const t = ui.cabinet.tasks;
  const { refresh, showToast } = useCabinet();
  const [isSending, setIsSending] = useState(false);

  async function handleClick() {
    setIsSending(true);
    try {
      await api('POST', '/rewards/daily');
      showToast(fill(t.claimed, { diamonds: plural(amount, ui.diamondCount) }));
    } catch (error) {
      showToast(getErrorText(error));
    }
    await refresh(); // награду могли забрать и в другой вкладке
    setIsSending(false);
  }

  return (
    <Button variant="plain" onClick={handleClick} disabled={isSending}>
      {t.claim}
    </Button>
  );
}
