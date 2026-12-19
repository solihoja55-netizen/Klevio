'use client';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Input } from '@/components/ui/Input';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import { CharacterKit } from './CharacterKit';
import styles from './UiKit.module.css';

export function UiKit() {
  const { ui } = useLocale();
  const t = ui.uiKit;
  return (
    <>
      <Section>
        <h1>{t.title}</h1>
        <p>{t.text}</p>
        <h2>{t.buttons}</h2>
        <div className={styles.row}>
          <Button>{t.primary}</Button>
          <Button disabled>{t.disabled}</Button>
        </div>
      </Section>
      <Section tone="primary">
        <Button variant="light">{t.light}</Button>
      </Section>
      <Section>
        <h2>{t.inputs}</h2>
        <div className={styles.fields}>
          <Input label={t.name} name="name" placeholder={t.namePlaceholder} />
          <Input label={t.email} name="email" type="email" defaultValue="malika@" error={t.emailError} />
        </div>
      </Section>
      <Section tone="tint">
        <h2>{t.states}</h2>
        <h3>{t.slow}</h3>
        <p>{t.slowNote}</p>
        <Loader />
        <h3>{t.error}</h3>
        <ErrorState onRetry={() => {}} />
        <h3>{t.empty}</h3>
        <EmptyState title={t.emptyTitle} text={t.emptyText} />
      </Section>
      <CharacterKit />
    </>
  );
}
