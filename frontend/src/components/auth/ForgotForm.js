'use client';

import { Input } from '@/components/ui/Input';
import { useLocale } from '@/context/LocaleContext';
import { api } from '@/lib/api';
import { AuthLayout } from './AuthLayout';
import { useForm } from './useForm';

// «Забыли пароль?»: почта → письмо со ссылкой. Есть ли такая почта, сервер не говорит
export function ForgotForm() {
  const { ui } = useLocale();
  const t = ui.auth.forgot;
  const form = useForm({ send: (values) => api('POST', '/auth/forgot-password', values) });

  function handleSubmit(event) {
    event.preventDefault();
    form.submit({ email: new FormData(event.currentTarget).get('email') });
  }

  return (
    <AuthLayout
      hero="book"
      texts={t}
      form={form}
      onSubmit={handleSubmit}
      result={
        form.stage === 'success' && (
          <>
            <p>
              <strong>{t.done}</strong>
            </p>
            <p>{ui.auth.spam}</p>
          </>
        )
      }
      note={ui.auth.spam}
      question={t.remembered}
      linkText={ui.auth.login.submit}
      linkHref="/login"
    >
      <Input
        label={ui.auth.email}
        name="email"
        type="email"
        autoComplete="email"
        error={form.errors.email}
      />
    </AuthLayout>
  );
}
