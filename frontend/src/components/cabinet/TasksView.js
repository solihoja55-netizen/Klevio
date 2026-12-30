'use client';

import { StreakCard } from '@/components/streak/StreakCard';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import styles from './Cards.module.css';
import { ContinueButton } from './ContinueButton';
import { CourseQuest } from './CourseQuest';
import { Panel } from './Panel';
import { TaskList } from './TaskList';

export function TasksView() {
  const { ui } = useLocale();
  const t = ui.cabinet.tasks;
  const { current } = useCabinet();
  return (
    <>
      <h1>{ui.cabinet.nav.tasks}</h1>
      <p className={styles.place}>{t.text}</p>
      <div className={styles.cards}>
        <StreakCard />
        <Panel>
          <TaskList />
        </Panel>
        {current && <CourseQuest courseId={current.course._id} />}
        <ContinueButton>{t.start}</ContinueButton>
      </div>
    </>
  );
}
