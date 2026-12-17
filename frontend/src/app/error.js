'use client';

import { useEffect } from 'react';
import { ErrorState } from '@/components/ui/ErrorState';
import { Section } from '@/components/ui/Section';

// Next.js показывает этот экран, если страница сломалась при отрисовке
export default function ErrorPage({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Section>
      <ErrorState titleAs="h1" onRetry={retry} />
    </Section>
  );
}
