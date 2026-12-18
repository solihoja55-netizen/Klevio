'use client';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useAuth } from '@/context/AuthContext';
import { withNext } from '@/lib/safePath';
import ru from '@/locales/ru.json';
import styles from './GuestNotice.module.css';

const t = ru.auth.only;

// Что видит в кабинете тот, кто ещё не вошёл. После входа он вернётся на path
export function GuestNotice({ title, path }) {
  const { status, restore } = useAuth();

  return (
    <Section>
      {status === 'loading' && <Loader />}
      {status === 'error' && (
        <ErrorState titleAs="h1" text={ru.error.noAnswer} onRetry={restore} />
      )}
      {status === 'guest' && (
        <EmptyState titleAs="h1" title={title} text={t.text}>
          <div className={styles.buttons}>
            <Button href={withNext('/login', path)}>{t.login}</Button>
            <Button href="/courses" variant="plain">
              {t.choose}
            </Button>
          </div>
        </EmptyState>
      )}
    </Section>
  );
}
