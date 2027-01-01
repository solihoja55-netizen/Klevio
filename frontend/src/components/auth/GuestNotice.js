'use client';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { isMatchPath, withNext } from '@/lib/safePath';
import styles from './GuestNotice.module.css';

// Что видит в кабинете тот, кто ещё не вошёл. После входа он вернётся на path
export function GuestNotice({ title, path }) {
  const { ui } = useLocale();
  const t = ui.auth.only;
  const { status, restore } = useAuth();
  const isInvite = isMatchPath(path);

  return (
    <Section>
      {status === 'loading' && <Loader />}
      {status === 'error' && (
        <ErrorState titleAs="h1" text={ui.error.noAnswer} onRetry={restore} />
      )}
      {status === 'guest' && (
        <EmptyState titleAs="h1" title={isInvite ? ui.chess.match.call : title} text={t.text}>
          <div className={styles.buttons}>
            <Button href={withNext('/login', path)}>{t.login}</Button>
            {isInvite ? (
              <Button href={withNext('/register', path)} variant="plain">
                {ui.auth.login.toRegister}
              </Button>
            ) : (
              <Button href="/courses" variant="plain">
                {t.choose}
              </Button>
            )}
          </div>
        </EmptyState>
      )}
    </Section>
  );
}
