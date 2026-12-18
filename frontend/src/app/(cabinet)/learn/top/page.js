import { TopView } from '@/components/cabinet/TopView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.cabinet.nav.top };

export default function TopPage() {
  return <TopView />;
}
