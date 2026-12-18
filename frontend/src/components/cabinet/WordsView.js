'use client';

import Link from 'next/link';
import { WordDeck } from '@/components/lesson/WordDeck';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApi } from '@/hooks/useApi';
import { canSpeak } from '@/lib/speech';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import { CourseGate } from './CourseGate';
import { PageState } from './PageState';
import styles from './WordsView.module.css';

const t = ru.cabinet.words;

export function WordsView() {
  return (
    <CourseGate>
      {({ course }) => (
        <>
          <h1>{t.title}</h1>
          <p className={styles.soft}>
            {fill(canSpeak(course.track) ? t.hintSpeak : t.hint, { course: course.title })}
          </p>
          <Words key={course._id} course={course} />
        </>
      )}
    </CourseGate>
  );
}

function Words({ course }) {
  const state = useApi(`/courses/${course._id}/words`);

  return (
    <PageState state={state}>
      {(lessons) =>
        lessons.length === 0 ? (
          <EmptyState title={t.empty} text={t.emptyText}>
            <Button href="/learn">{ru.lesson.toLessons}</Button>
          </EmptyState>
        ) : (
          lessons.map(({ _id, title, words }) => (
            <section key={_id} className={styles.lesson}>
              <div className={styles.head}>
                <h2>{title}</h2>
                <Link href={`/lessons/${_id}`}>{t.repeat}</Link>
              </div>
              <WordDeck words={words} track={course.track} />
            </section>
          ))
        )
      }
    </PageState>
  );
}
