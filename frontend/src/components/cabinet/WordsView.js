'use client';

import Link from 'next/link';
import { WordDeck } from '@/components/lesson/WordDeck';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { canSpeak } from '@/lib/speech';
import { CourseGate } from './CourseGate';
import { PageState } from './PageState';
import { ReviewPanel } from './review/ReviewPanel';
import styles from './WordsView.module.css';

export function WordsView() {
  const { ui, fill, getName } = useLocale();
  const t = ui.cabinet.words;
  return (
    <CourseGate>
      {({ course }) => (
        <>
          <h1>{t.title}</h1>
          <p className={styles.soft}>
            {fill(canSpeak(course.track) ? t.hintSpeak : t.hint, { course: getName(course.title) })}
          </p>
          <ReviewPanel courseId={course._id} />
          <Words key={course._id} course={course} />
        </>
      )}
    </CourseGate>
  );
}

function Words({ course }) {
  const { ui } = useLocale();
  const t = ui.cabinet.words;
  const state = useApi(`/courses/${course._id}/words`);

  return (
    <PageState state={state}>
      {(lessons) =>
        lessons.length === 0 ? (
          <EmptyState title={t.empty} text={t.emptyText}>
            <Button href="/learn">{ui.lesson.toLessons}</Button>
          </EmptyState>
        ) : (
          lessons.map(({ _id, title, words }) => (
            <section key={_id} className={styles.lesson}>
              <div className={styles.head}>
                <h2>
                  <bdi>{title}</bdi>
                </h2>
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
