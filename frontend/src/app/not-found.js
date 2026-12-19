import { SiteFrame } from '@/components/layout/SiteFrame';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Section } from '@/components/ui/Section';
import { getDictionary, titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.notFound.title);

export default async function NotFound() {
  const ui = await getDictionary();
  return (
    <SiteFrame>
      <Section>
        <EmptyState titleAs="h1" title={ui.notFound.title} text={ui.notFound.text}>
          <Button href="/">{ui.common.toHome}</Button>
        </EmptyState>
      </Section>
    </SiteFrame>
  );
}
