'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { CourseCardBig } from '@/components/course/CourseCardBig';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { GuestSteps } from '@/components/layout/GuestSteps';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import { withCourse, withNext } from '@/lib/safePath';
import { AuthLayout } from './AuthLayout';
import { LocationFields } from './LocationFields';
import { useAuthForm } from './useAuthForm';

// Регистрация после «Начать учиться». Курс начнётся сам, а его герой станет героем ученика.
// Без курса сюда приходят только по приглашению на партию: nextPath — её адрес
export function RegisterForm({ courseId, startLesson, nextPath }) {
  const { ui, fill, getName } = useLocale();
  const t = ui.auth.register;
  const { register, updateUser } = useAuth();
  const { data: course } = useApi(courseId ? `/courses/${courseId}` : null); // не загрузился — форма работает и без него
  const hero = courseId ? getCategoryHero(course?.category?.slug) : 'queen';
  const texts = courseId ? t : { ...t, title: ui.chess.match.call, text: ui.auth.only.text };
  const form = useAuthForm({ send, nextPath, courseId, startLesson });
  const { errors } = form;
  const firstLesson = course?.lessons[(startLesson ?? 1) - 1];

  const locations = useApi('/locations');
  const [country, setCountry] = useState('');
  const regions = locations.data?.find((item) => item.code === country)?.regions ?? [];

  async function send(values) {
    try {
      await register(values);
    } catch (error) {
      // Ответ потерялся, но аккаунт мог создаться: советуем попробовать войти
      throw error.isUnavailable ? { code: 'REGISTER_NO_ANSWER' } : error;
    }
    if (course) {
      // Мелочь, ради которой нельзя сорвать регистрацию: героя можно сменить в профиле
      await api('PATCH', '/users/me', { hero }).then(({ data }) => updateUser(data), () => {});
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const region = data.get('region') || null;

    // Для сервера страна необязательна, но без неё ученик не попадёт в топ страны
    if (!country) {
      form.fail({ country: { code: 'COUNTRY_REQUIRED' } });
      return;
    }
    if (regions.length > 0 && !region) {
      form.fail({ region: { code: 'REGION_REQUIRED' } });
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
      hero={hero}
      top={courseId && <GuestSteps step={3} />}
      card={
        course && (
          <CourseCardBig hero={hero} heroState="win" title={getName(course.title)}>
            {firstLesson && <p>{fill(t.firstLesson, { title: firstLesson.title })}</p>}
          </CourseCardBig>
        )
      }
      texts={texts}
      form={form}
      onSubmit={handleSubmit}
      question={t.hasAccount}
      linkText={t.toLogin}
      linkHref={courseId ? withCourse('/login', courseId, startLesson) : withNext('/login', nextPath)}
    >
      <Input label={t.name} name="name" autoComplete="name" hint={t.nameHint} error={errors.name} />
      <Input label={ui.auth.email} name="email" type="email" autoComplete="email" error={errors.email} />
      <Input
        label={ui.auth.password}
        name="password"
        type="password"
        autoComplete="new-password"
        hint={t.passwordHint}
        error={errors.password}
      />
      <LocationFields
        locations={locations}
        country={country}
        onCountryChange={setCountry}
        errors={errors}
      />
    </AuthLayout>
  );
}
