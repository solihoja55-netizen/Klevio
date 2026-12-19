'use client';

import { useEffect, useState } from 'react';
import { AccessError } from '@/components/lesson/AccessError';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { usePageTitle } from '@/hooks/usePageTitle';
import { api } from '@/lib/api';
import { TestGame } from './TestGame';
import { TestRules } from './TestRules';

// Правила → «Начать» → вопросы. Если попытка уже начата, сразу вопросы
export function TestView({ id }) {
  const { ui, fill } = useLocale();
  const t = ui.test;
  const { data: test, error, reload } = useApi(`/tests/${encodeURIComponent(id)}`);
  const [attempt, setAttempt] = useState(null);
  const [startError, setStartError] = useState(null);
  const [resumedId, setResumedId] = useState(null);
  usePageTitle(test && fill(t.title, { lesson: test.lesson.title }));

  // Запоминаем начатую попытку. Если на последнем вопросе сменить язык, сервер уже не назовёт её
  // активной, а вопрос должен остаться на экране
  useEffect(() => {
    if (test?.activeAttemptId) {
      setResumedId(test.activeAttemptId);
    }
  }, [test]);

  async function start() {
    setStartError(null);
    try {
      const { data } = await api('POST', `/tests/${id}/attempts`);
      setAttempt(data);
    } catch (failure) {
      setStartError(failure);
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
  const activeId = resumedId ?? test.activeAttemptId;
  if (activeId) {
    return <ResumedTest attemptId={activeId} course={test.course} />;
  }
  return <TestRules test={test} onStart={start} error={startError} />;
}

function ResumedTest({ attemptId, course }) {
  const { ui } = useLocale();
  const t = ui.test;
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
