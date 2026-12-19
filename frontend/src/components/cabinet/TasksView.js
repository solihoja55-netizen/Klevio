'use client';

import { Diamond } from '@/components/ui/Diamond';
import { useLocale } from '@/context/LocaleContext';
import styles from './Cards.module.css';
import { Panel } from './Panel';
import { TaskList } from './TaskList';

export function TasksView() {
  const { ui } = useLocale();
  const t = ui.cabinet.tasks;
  return (
    <>
      <h1>{ui.cabinet.nav.tasks}</h1>
      <p className={styles.place}>
        {t.text} <Diamond />
        <span className="visually-hidden">{ui.header.diamonds}</span>
      </p>
      <div className={styles.cards}>
        <Panel>
          <TaskList />
        </Panel>
      </div>
    </>
  );
}
