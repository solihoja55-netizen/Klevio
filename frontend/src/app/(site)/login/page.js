import { LoginForm } from '@/components/auth/LoginForm';
import { titleOf } from '@/lib/dictionary';
import { getCourseId, getSafePath, getStartLesson } from '@/lib/safePath';

export const generateMetadata = titleOf((ui) => ui.auth.login.title);

export default async function LoginPage({ searchParams }) {
  const { next, course, start } = await searchParams;
  return (
    <LoginForm
      nextPath={getSafePath(next)}
      courseId={getCourseId(course)}
      startLesson={getStartLesson(start)}
    />
  );
}
