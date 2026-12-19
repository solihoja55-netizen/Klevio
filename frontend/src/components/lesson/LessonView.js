'use client';

import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { AccessError } from './AccessError';
import { LessonContent } from './LessonContent';

export function LessonView({ id }) {
  const { ui } = useLocale();
  const t = ui.lesson;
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
