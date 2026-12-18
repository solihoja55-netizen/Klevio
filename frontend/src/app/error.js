'use client';

import { useEffect } from 'react';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { ErrorState } from '@/components/ui/ErrorState';
import { Section } from '@/components/ui/Section';

// Next.js показывает этот экран, если страница сломалась при отрисовке
export default function ErrorPage({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <SiteFrame>
      <Section>
        <ErrorState titleAs="h1" onRetry={retry} />
      </Section>
    </SiteFrame>
  );
}
