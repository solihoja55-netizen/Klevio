'use client';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useAuth } from '@/context/AuthContext';
import { withNext } from '@/lib/safePath';
import ru from '@/locales/ru.json';
import styles from './StudentOnly.module.css';

const t = ru.auth.only;

// Страница только для вошедших. Гость видит объяснение и после входа вернётся на path.
// children — функция, она получает ученика
export function StudentOnly({ title, path, children }) {
  const { user, status, restore } = useAuth();

  if (status === 'user') {
    return children(user);
  }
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
            <Button href={withNext('/register', path)}>{t.register}</Button>
          </div>
        </EmptyState>
      )}
    </Section>
  );
}
