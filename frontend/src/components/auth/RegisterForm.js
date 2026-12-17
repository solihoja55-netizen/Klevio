'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useApi } from '@/hooks/useApi';
import { withNext } from '@/lib/safePath';
import ru from '@/locales/ru.json';
import { AuthLayout } from './AuthLayout';
import { LocationFields } from './LocationFields';
import { useAuthForm } from './useAuthForm';

const t = ru.auth.register;

export function RegisterForm({ nextPath }) {
  const { register } = useAuth();
  const form = useAuthForm({ send: register, nextPath, noAnswerText: t.noAnswer });
  const { errors } = form;

  const locations = useApi('/locations');
  const [country, setCountry] = useState('');
  const regions = locations.data?.find((item) => item.code === country)?.regions ?? [];

  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const region = data.get('region') || null;

    // Для сервера страна необязательна, но без неё ученик не попадёт в топ страны
    if (!country) {
      form.fail({ country: t.countryRequired });
      return;
    }
    if (regions.length > 0 && !region) {
      form.fail({ region: t.regionRequired });
      return;
    }
    form.submit({
      name: data.get('name'),
      email: data.get('email'),
      password: data.get('password'),
      country,
      region,
    });
  }

  return (
    <AuthLayout
      hero="bulb"
      texts={t}
      form={form}
      onSubmit={handleSubmit}
      question={t.hasAccount}
      linkText={t.toLogin}
      linkHref={withNext('/login', nextPath)}
    >
      <Input label={t.name} name="name" autoComplete="name" hint={t.nameHint} error={errors.name} />
      <Input label={ru.auth.email} name="email" type="email" autoComplete="email" error={errors.email} />
      <Input
        label={ru.auth.password}
        name="password"
        type="password"
        autoComplete="new-password"
        hint={t.passwordHint}
        error={errors.password}
      />
      <LocationFields
        locations={locations}
        country={country}
        regions={regions}
        onCountryChange={setCountry}
        errors={errors}
      />
    </AuthLayout>
  );
}
