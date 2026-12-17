import { RegisterForm } from '@/components/auth/RegisterForm';
import { getSafePath } from '@/lib/safePath';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.auth.register.title };

export default async function RegisterPage({ searchParams }) {
  const { next } = await searchParams;
  return <RegisterForm nextPath={getSafePath(next)} />;
}
