'use client';

import { StudentOnly } from '@/components/auth/StudentOnly';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useApi } from '@/hooks/useApi';
import ru from '@/locales/ru.json';
import { AccessError } from './AccessError';
import { LessonContent } from './LessonContent';

const t = ru.lesson;

export function LessonView({ id }) {
  return (
    <StudentOnly title={t.guestTitle} path={`/lessons/${id}`}>
      {/* key: если вошёл другой ученик, всё загружается заново */}
      {(user) => <StudentLesson key={user._id} id={id} userId={user._id} />}
    </StudentOnly>
  );
}

function StudentLesson({ id, userId }) {
  const { data, error, reload } = useApi(`/lessons/${encodeURIComponent(id)}`);

  if (data) {
    return <LessonContent initialLesson={data} userId={userId} />;
  }
  return (
    <Section>
      {error ? <AccessError error={error} notFound={t.notFound} onRetry={reload} /> : <Loader />}
    </Section>
  );
}
