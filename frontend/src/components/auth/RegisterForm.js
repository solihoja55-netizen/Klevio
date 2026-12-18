'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { CourseCardBig } from '@/components/course/CourseCardBig';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { GuestSteps } from '@/components/layout/GuestSteps';
import { useAuth } from '@/context/AuthContext';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import { withCourse } from '@/lib/safePath';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import { AuthLayout } from './AuthLayout';
import { LocationFields } from './LocationFields';
import { useAuthForm } from './useAuthForm';

const t = ru.auth.register;

// Регистрация после «Начать учиться». Курс начнётся сам, а его герой станет героем ученика
export function RegisterForm({ courseId }) {
  const { register, updateUser } = useAuth();
  const { data: course } = useApi(`/courses/${courseId}`); // не загрузился — форма работает и без него
  const hero = getCategoryHero(course?.category?.slug);
  const form = useAuthForm({ send, courseId, noAnswerText: t.noAnswer });
  const { errors } = form;

  const locations = useApi('/locations');
  const [country, setCountry] = useState('');
  const regions = locations.data?.find((item) => item.code === country)?.regions ?? [];

  async function send(values) {
    await register(values);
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
      hero={hero}
      top={<GuestSteps step={3} />}
      card={
        course && (
          <CourseCardBig hero={hero} heroState="win" title={course.title}>
            {course.lessons.length > 0 && (
              <p>{fill(t.firstLesson, { title: course.lessons[0].title })}</p>
            )}
          </CourseCardBig>
        )
      }
      texts={t}
      form={form}
      onSubmit={handleSubmit}
      question={t.hasAccount}
      linkText={t.toLogin}
      linkHref={withCourse('/login', courseId)}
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
