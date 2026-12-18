import { CourseChoice } from '@/components/auth/CourseChoice';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { getCourseId, getSafePath } from '@/lib/safePath';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.auth.register.title };

export default async function RegisterPage({ searchParams }) {
  const { next, course } = await searchParams;
  const courseId = getCourseId(course);
  return courseId ? (
    <RegisterForm courseId={courseId} />
  ) : (
    <CourseChoice nextPath={getSafePath(next)} />
  );
}
