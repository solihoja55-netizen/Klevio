import { TasksView } from '@/components/cabinet/TasksView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.cabinet.nav.tasks);

export default function TasksPage() {
  return <TasksView />;
}
