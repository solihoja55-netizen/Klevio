import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Section } from '@/components/ui/Section';
import { withNext } from '@/lib/safePath';
import ru from '@/locales/ru.json';

const t = ru.guest;

// Регистрацию открыли без курса: сначала просим выбрать его
export function CourseChoice({ nextPath }) {
  return (
    <Section>
      <EmptyState titleAs="h1" title={t.chooseTitle} text={t.chooseText}>
        <Button href="/courses">{ru.home.team.choose}</Button>
        <p style={{ margin: '18px auto 0' }}>
          {ru.auth.register.hasAccount}{' '}
          <Link href={withNext('/login', nextPath)}>{ru.auth.register.toLogin}</Link>
        </p>
      </EmptyState>
    </Section>
  );
}
