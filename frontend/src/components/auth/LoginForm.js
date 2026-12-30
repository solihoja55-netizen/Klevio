'use client';

import Link from 'next/link';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { withCourse, withNext } from '@/lib/safePath';
import { AuthLayout } from './AuthLayout';
import styles from './AuthLayout.module.css';
import { useAuthForm } from './useAuthForm';

export function LoginForm({ nextPath, courseId, startLesson }) {
  const { ui } = useLocale();
  const t = ui.auth.login;
  const { login } = useAuth();
  const form = useAuthForm({ send: login, nextPath, courseId, startLesson });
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
      linkHref={
        courseId ? withCourse('/register', courseId, startLesson) : withNext('/register', nextPath)
      }
    >
      <Input label={ui.auth.email} name="email" type="email" autoComplete="email" error={errors.email} />
      <Input
        label={ui.auth.password}
        name="password"
        type="password"
        autoComplete="current-password"
        error={errors.password}
      />
      <p className={styles.forgot}>
        <Link href="/forgot-password">{t.forgot}</Link>
      </p>
    </AuthLayout>
  );
}
