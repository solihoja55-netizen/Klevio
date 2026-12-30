'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { api } from '@/lib/api';
import { AuthLayout } from './AuthLayout';
import { useForm } from './useForm';

// Новый пароль по ссылке из письма
export function ResetForm({ token: initialToken }) {
  const { ui } = useLocale();
  const t = ui.auth.reset;
  const { status, logout } = useAuth();
  const [token] = useState(initialToken);
  const form = useForm({ send });
  const { errors } = form;
  const isDone = form.stage === 'success';
  // Ссылка не подошла: предлагаем получить новую
  const isBadLink = errors.form?.code === 'RESET_LINK_INVALID';
  const loginText = isDone ? '' : ui.auth.login.submit; // после успеха есть кнопка «Войти»

  // Убираем токен из адреса, чтобы он не остался в истории браузера
  useEffect(() => {
    window.history.replaceState(null, '', '/reset-password');
  }, []);

  async function send({ password }) {
    await api('POST', '/auth/reset-password', { token, password });
    if (status === 'user') {
      await logout().catch(() => {}); // сервер уже закрыл все сессии, закрываем и на странице
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!token) {
      form.fail({ form: { code: 'RESET_LINK_INVALID' } });
      return;
    }
    form.submit({ password: new FormData(event.currentTarget).get('password') });
  }

  return (
    <AuthLayout
      hero="book"
      texts={t}
      form={form}
      onSubmit={handleSubmit}
      result={
        isDone && (
          <>
            <p>
              <strong>{t.done}</strong>
            </p>
            <Button href="/login">{ui.auth.login.submit}</Button>
          </>
        )
      }
      question={isBadLink ? '' : ui.auth.forgot.remembered}
      linkText={isBadLink ? ui.auth.forgot.submit : loginText}
      linkHref={isBadLink ? '/forgot-password' : '/login'}
    >
      <Input
        label={t.password}
        name="password"
        type="password"
        autoComplete="new-password"
        hint={ui.auth.register.passwordHint}
        error={errors.password}
      />
    </AuthLayout>
  );
}
