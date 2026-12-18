import { LoginForm } from '@/components/auth/LoginForm';
import { getSafePath } from '@/lib/safePath';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.auth.login.title };

export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;
  return <LoginForm nextPath={getSafePath(next)} />;
}
