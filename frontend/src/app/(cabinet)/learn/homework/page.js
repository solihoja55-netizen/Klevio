import { HomeworkView } from '@/components/cabinet/HomeworkView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.cabinet.nav.homework };

export default function HomeworkPage() {
  return <HomeworkView />;
}
