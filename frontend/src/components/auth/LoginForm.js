'use client';

import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { withCourse, withNext } from '@/lib/safePath';
import ru from '@/locales/ru.json';
import { AuthLayout } from './AuthLayout';
import { useAuthForm } from './useAuthForm';

const t = ru.auth.login;

export function LoginForm({ nextPath, courseId }) {
  const { login } = useAuth();
  const form = useAuthForm({ send: login, nextPath, courseId });
  const { errors } = form;

  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    form.submit({ email: data.get('email'), password: data.get('password') });
  }

  return (
    <AuthLayout
      hero="book"
      texts={t}
      form={form}
      onSubmit={handleSubmit}
      question={t.noAccount}
      linkText={t.toRegister}
      linkHref={courseId ? withCourse('/register', courseId) : withNext('/register', nextPath)}
    >
      <Input label={ru.auth.email} name="email" type="email" autoComplete="email" error={errors.email} />
      <Input
        label={ru.auth.password}
        name="password"
        type="password"
        autoComplete="current-password"
        error={errors.password}
      />
    </AuthLayout>
  );
}
