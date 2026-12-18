import { SiteFrame } from '@/components/layout/SiteFrame';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Section } from '@/components/ui/Section';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.notFound.title };

export default function NotFound() {
  return (
    <SiteFrame>
      <Section>
        <EmptyState titleAs="h1" title={ru.notFound.title} text={ru.notFound.text}>
          <Button href="/">{ru.common.toHome}</Button>
        </EmptyState>
      </Section>
    </SiteFrame>
  );
}
