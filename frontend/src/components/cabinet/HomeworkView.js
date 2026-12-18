'use client';

import { Assignment } from '@/components/lesson/Homework';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApi } from '@/hooks/useApi';
import ru from '@/locales/ru.json';
import styles from './Cards.module.css';
import { PageState } from './PageState';
import { Panel } from './Panel';

const t = ru.cabinet.homework;

export function HomeworkView() {
  const state = useApi('/users/me/assignments');

  return (
    <>
      <h1>{ru.cabinet.nav.homework}</h1>
      <PageState state={state}>
        {(assignments) =>
          assignments.length === 0 ? (
            <EmptyState title={t.empty} text={t.emptyText}>
              <Button href="/learn">{ru.lesson.toLessons}</Button>
            </EmptyState>
          ) : (
            <div className={styles.cards}>
              {assignments.map((assignment) => (
                <Panel key={assignment._id} title={assignment.title}>
                  <p className={styles.place}>
                    {assignment.course.title} · {assignment.lesson.title}
                  </p>
                  <Assignment assignment={assignment} />
                </Panel>
              ))}
            </div>
          )
        }
      </PageState>
    </>
  );
}
