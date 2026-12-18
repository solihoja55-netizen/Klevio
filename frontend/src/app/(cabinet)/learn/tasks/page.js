import { TasksView } from '@/components/cabinet/TasksView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.cabinet.nav.tasks };

export default function TasksPage() {
  return <TasksView />;
}
