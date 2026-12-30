'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Character } from '@/components/character/Character';
import { HEROES } from '@/components/character/heroes';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { AccessError } from '@/components/lesson/AccessError';
import { Homework } from '@/components/lesson/Homework';
import { Button } from '@/components/ui/Button';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { AnswerReview } from './AnswerReview';
import { DiamondSum } from './DiamondSum';
import styles from './ResultView.module.css';

export function ResultView({ id }) {
  const { ui } = useLocale();
  const t = ui.result;
  const router = useRouter();
  const { data: attempt, error, reload } = useApi(`/attempts/${encodeURIComponent(id)}`);

  // Тест ещё идёт: возвращаемся к вопросам
  const activeTestId = attempt?.status === 'active' ? attempt.testId : null;
  useEffect(() => {
    if (activeTestId) {
      router.replace(`/tests/${activeTestId}`);
    }
  }, [activeTestId, router]);

  if (attempt && !activeTestId) {
    return <Result attempt={attempt} />;
  }
  return (
    <Section>
      {error ? <AccessError error={error} notFound={t.notFound} onRetry={reload} /> : <Loader />}
    </Section>
  );
}

function getTitle({ status, lives, finishedAt, expiresAt }, locale) {
  const { ui } = locale;
  const t = ui.result;
  if (status === 'passed') {
    return t.passed;
  }
  if (lives === 0) {
    return t.noLives;
  }
  return finishedAt >= expiresAt ? t.timeUp : t.failed;
}

function Result({ attempt }) {
  const locale = useLocale();
  const { ui } = locale;
  const t = ui.result;
  const { refresh } = useCabinet();
  // Из урока берём героя и домашнее задание. Если он не загрузился, результат всё равно покажем
  const { data: lesson, isLoading } = useApi(`/lessons/${attempt.lessonId}`);
  const isPassed = attempt.status === 'passed';

  // Алмазы начислены, следующий урок открыт: обновляем кабинет
  useEffect(() => {
    if (isPassed) {
      refresh();
    }
  }, [isPassed, refresh]);

  if (isLoading) {
    return (
      <Section>
        <Loader />
      </Section>
    );
  }

  const hero = getCategoryHero(lesson?.course.category?.slug);
  return (
    <Section>
      <div className={styles.grid}>
        <div>
          <h1>{getTitle(attempt, locale)}</h1>
          {isPassed ? <Team hero={hero} /> : <SadHero hero={hero} />}
          <DiamondSum attempt={attempt} />
          <div className={styles.buttons}>
            {isPassed ? (
              <Button href="/learn">{t.next}</Button>
            ) : (
              <Button href={`/lessons/${attempt.lessonId}`}>{t.repeatLesson}</Button>
            )}
            <Button href={`/tests/${attempt.testId}`} variant="plain">
              {t.again}
            </Button>
            {lesson?.hasPractice && (
              <Button href={`/lessons/${attempt.lessonId}/practice`} variant="plain">
                {ui.practice.title}
              </Button>
            )}
          </div>
        </div>
        <AnswerReview questions={attempt.questions} isPassed={isPassed} />
      </div>
      {isPassed && lesson?.assignments.length > 0 && (
        <Homework assignments={lesson.assignments} hasTest />
      )}
    </Section>
  );
}

// Герой раздела и ещё четверо празднуют вместе
function Team({ hero }) {
  const friends = Object.keys(HEROES).filter((name) => name !== hero);
  return (
    <div className={styles.team}>
      {[hero, ...friends.slice(0, 4)].map((name) => (
        <Character key={name} hero={name} state="win" className={styles.member} decorative />
      ))}
    </div>
  );
}

function SadHero({ hero }) {
  const { ui } = useLocale();
  const t = ui.result;
  return (
    <div className={styles.say}>
      <Character hero={hero} state="sad" className={styles.sad} decorative />
      <p>{t.sad}</p>
    </div>
  );
}
