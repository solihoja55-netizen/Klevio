'use client';

import { Diamond } from '@/components/ui/Diamond';
import ru from '@/locales/ru.json';
import styles from './Cards.module.css';
import { Panel } from './Panel';
import { TaskList } from './TaskList';

const t = ru.cabinet.tasks;

export function TasksView() {
  return (
    <>
      <h1>{ru.cabinet.nav.tasks}</h1>
      <p className={styles.place}>
        {t.text} <Diamond />
        <span className="visually-hidden">{ru.header.diamonds}</span>
      </p>
      <div className={styles.cards}>
        <Panel>
          <TaskList />
        </Panel>
      </div>
    </>
  );
}
