'use client';

import { useState } from 'react';
import { StudentOnly } from '@/components/auth/StudentOnly';
import { AccessError } from '@/components/lesson/AccessError';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useApi } from '@/hooks/useApi';
import { usePageTitle } from '@/hooks/usePageTitle';
import { api } from '@/lib/api';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import { TestGame } from './TestGame';
import { TestRules } from './TestRules';

const t = ru.test;

export function TestView({ id }) {
  return (
    <StudentOnly title={t.guestTitle} path={`/tests/${id}`}>
      {/* key: если вошёл другой ученик, всё загружается заново */}
      {(user) => <StudentTest key={user._id} id={id} />}
    </StudentOnly>
  );
}

// Правила → «Начать» → вопросы. Если попытка уже начата, сразу вопросы
function StudentTest({ id }) {
  const { data: test, error, reload } = useApi(`/tests/${encodeURIComponent(id)}`);
  const [attempt, setAttempt] = useState(null);
  const [startError, setStartError] = useState('');
  usePageTitle(test && fill(t.title, { lesson: test.lesson.title }));

  async function start() {
    setStartError('');
    try {
      const { data } = await api('POST', `/tests/${id}/attempts`);
      setAttempt(data);
    } catch (failure) {
      setStartError(failure.message);
      // Ответ мог потеряться по дороге, а попытка уже идёт. Спрашиваем сервер
      if (failure.isUnavailable) {
        reload();
      }
    }
  }

  if (!test) {
    return (
      <Section>
        {error ? <AccessError error={error} notFound={t.notFound} onRetry={reload} /> : <Loader />}
      </Section>
    );
  }
  if (attempt) {
    return <TestGame initialAttempt={attempt} course={test.course} />;
  }
  if (test.activeAttemptId) {
    return <ResumedTest attemptId={test.activeAttemptId} course={test.course} />;
  }
  return <TestRules test={test} onStart={start} error={startError} />;
}

function ResumedTest({ attemptId, course }) {
  const { data, error, reload } = useApi(`/attempts/${attemptId}`);

  if (data) {
    return <TestGame initialAttempt={data} course={course} />;
  }
  return (
    <Section>
      {error ? <AccessError error={error} notFound={t.notFound} onRetry={reload} /> : <Loader />}
    </Section>
  );
}
