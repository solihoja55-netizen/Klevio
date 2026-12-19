'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import { withNext } from '@/lib/safePath';

// Регистрацию открыли без курса: сначала просим выбрать его
export function CourseChoice({ nextPath }) {
  const { ui } = useLocale();
  const t = ui.guest;
  return (
    <Section>
      <EmptyState titleAs="h1" title={t.chooseTitle} text={t.chooseText}>
        <Button href="/courses">{ui.home.team.choose}</Button>
        <p style={{ margin: '18px auto 0' }}>
          {ui.auth.register.hasAccount}{' '}
          <Link href={withNext('/login', nextPath)}>{ui.auth.register.toLogin}</Link>
        </p>
      </EmptyState>
    </Section>
  );
}
