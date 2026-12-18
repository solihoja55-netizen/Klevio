import { LearnView } from '@/components/cabinet/LearnView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.cabinet.nav.learn };

export default function LearnPage() {
  return <LearnView />;
}
