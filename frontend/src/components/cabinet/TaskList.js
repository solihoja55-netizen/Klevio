import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/Tag';
import { useCabinet } from '@/context/CabinetContext';
import { api } from '@/lib/api';
import { isChess } from '@/lib/chess/isChess';
import { fill, plural } from '@/lib/text';
import ru from '@/locales/ru.json';
import { NavIcon } from './navIcons';
import { PageState } from './PageState';
import styles from './TaskList.module.css';

const t = ru.cabinet.tasks;

// Три задания дня. Нужны и на своей странице, и сбоку на «Учёбе»
export function TaskList() {
  const { tasks, current } = useCabinet();
  // Тест лежит в уроке, поэтому ведём сразу в следующий урок
  const nextLessonId = current?.course.status === 'published' && current.progress.nextLessonId;
  // В курсе шахмат задача дня стоит первой на вкладке «Задачи», у остальных — на своей странице
  const puzzleHref = isChess(current?.course) ? '/learn?tab=puzzles' : '/learn/chess';

  return (
    <PageState state={tasks}>
      {({ daily, test, puzzle }) => (
        <ul className={styles.list}>
          <Task icon="tasks" title={t.daily} text={getReward(daily.amount)} isDone={daily.isDone}>
            <DailyButton amount={daily.amount} />
          </Task>
          <Task icon="learn" title={t.test} text={t.testReward} isDone={test.isDone}>
            <Button variant="plain" href={nextLessonId ? `/lessons/${nextLessonId}` : '/learn'}>
              {t.start}
            </Button>
          </Task>
          <Task icon="chess" title={t.puzzle} text={getReward(puzzle.amount)} isDone={puzzle.isDone}>
            <Button variant="plain" href={puzzleHref}>
              {t.solve}
            </Button>
          </Task>
        </ul>
      )}
    </PageState>
  );
}

function getReward(amount) {
  return fill(t.reward, { diamonds: plural(amount, ru.diamondCount) });
}

function Task({ icon, title, text, isDone, children }) {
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
  const { refresh, showToast } = useCabinet();
  const [isSending, setIsSending] = useState(false);

  async function handleClick() {
    setIsSending(true);
    try {
      await api('POST', '/rewards/daily');
      showToast(fill(t.claimed, { diamonds: plural(amount, ru.diamondCount) }));
    } catch (error) {
      showToast(error.message);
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
