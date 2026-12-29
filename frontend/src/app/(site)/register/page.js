import { CourseChoice } from '@/components/auth/CourseChoice';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { titleOf } from '@/lib/dictionary';
import { getCourseId, getSafePath, getStartLesson } from '@/lib/safePath';

export const generateMetadata = titleOf((ui) => ui.auth.register.title);

export default async function RegisterPage({ searchParams }) {
  const { next, course, start } = await searchParams;
  const courseId = getCourseId(course);
  return courseId ? (
    <RegisterForm courseId={courseId} startLesson={getStartLesson(start)} />
  ) : (
    <CourseChoice nextPath={getSafePath(next)} />
  );
}
