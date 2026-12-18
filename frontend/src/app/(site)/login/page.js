import { LoginForm } from '@/components/auth/LoginForm';
import { getCourseId, getSafePath } from '@/lib/safePath';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.auth.login.title };

export default async function LoginPage({ searchParams }) {
  const { next, course } = await searchParams;
  return <LoginForm nextPath={getSafePath(next)} courseId={getCourseId(course)} />;
}
