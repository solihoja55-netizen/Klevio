import { CourseChoice } from '@/components/auth/CourseChoice';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { titleOf } from '@/lib/dictionary';
import { getCourseId, getSafePath, getStartLesson, isMatchPath } from '@/lib/safePath';

export const generateMetadata = titleOf((ui) => ui.auth.register.title);

export default async function RegisterPage({ searchParams }) {
  const { next, course, start } = await searchParams;
  const courseId = getCourseId(course);
  const nextPath = getSafePath(next);
  if (courseId) {
    return <RegisterForm courseId={courseId} startLesson={getStartLesson(start)} />;
  }
  // Пришёл по приглашению на партию: курс выберет потом
  return isMatchPath(nextPath) ? (
    <RegisterForm nextPath={nextPath} />
  ) : (
    <CourseChoice nextPath={nextPath} />
  );
}
