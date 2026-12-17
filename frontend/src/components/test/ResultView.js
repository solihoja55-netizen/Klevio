'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { StudentOnly } from '@/components/auth/StudentOnly';
import { Character } from '@/components/character/Character';
import { HEROES } from '@/components/character/heroes';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { AccessError } from '@/components/lesson/AccessError';
import { Homework } from '@/components/lesson/Homework';
import { Button } from '@/components/ui/Button';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useAuth } from '@/context/AuthContext';
import { useApi } from '@/hooks/useApi';
import ru from '@/locales/ru.json';
import { AnswerReview } from './AnswerReview';
import { DiamondSum } from './DiamondSum';
import styles from './ResultView.module.css';

const t = ru.result;

export function ResultView({ id }) {
  return (
    <StudentOnly title={t.guestTitle} path={`/attempts/${id}`}>
      {(user) => <StudentResult key={user._id} id={id} />}
    </StudentOnly>
  );
}

function StudentResult({ id }) {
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

function getTitle({ status, lives, finishedAt, expiresAt }) {
  if (status === 'passed') {
    return t.passed;
  }
  if (lives === 0) {
    return t.noLives;
  }
  return finishedAt >= expiresAt ? t.timeUp : t.failed;
}

function Result({ attempt }) {
  const { refreshUser } = useAuth();
  // Из урока берём героя и домашнее задание. Если он не загрузился, результат всё равно покажем
  const { data: lesson, isLoading } = useApi(`/lessons/${attempt.lessonId}`);
  const isPassed = attempt.status === 'passed';

  // Алмазы уже начислены: обновляем число в шапке
  useEffect(() => {
    if (isPassed) {
      refreshUser();
    }
  }, [isPassed, refreshUser]);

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
          <h1>{getTitle(attempt)}</h1>
          {isPassed ? <Team hero={hero} /> : <SadHero hero={hero} />}
          <DiamondSum attempt={attempt} />
          <div className={styles.buttons}>
            <Button href={`/lessons/${attempt.lessonId}`}>
              {isPassed ? t.toLesson : t.repeatLesson}
            </Button>
            <Button href={`/tests/${attempt.testId}`}>{t.again}</Button>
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
  return (
    <div className={styles.say}>
      <Character hero={hero} state="sad" className={styles.sad} decorative />
      <p>{t.sad}</p>
    </div>
  );
}
