'use client';

import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useCabinet } from '@/context/CabinetContext';
import { useApi } from '@/hooks/useApi';
import ru from '@/locales/ru.json';
import { AccessError } from './AccessError';
import { LessonContent } from './LessonContent';

const t = ru.lesson;

export function LessonView({ id }) {
  const { user } = useCabinet();
  const { data, error, reload } = useApi(`/lessons/${encodeURIComponent(id)}`);

  if (data) {
    return <LessonContent initialLesson={data} userId={user._id} />;
  }
  return (
    <Section>
      {error ? <AccessError error={error} notFound={t.notFound} onRetry={reload} /> : <Loader />}
    </Section>
  );
}
