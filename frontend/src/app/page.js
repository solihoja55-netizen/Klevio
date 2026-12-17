import { Section } from '@/components/ui/Section';
import ru from '@/locales/ru.json';

export default function HomePage() {
  return (
    <Section tone="primary">
      <h1>{ru.home.title}</h1>
      <p>{ru.home.text}</p>
    </Section>
  );
}
