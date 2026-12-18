import { AdminShell } from '@/components/admin/AdminShell';
import ru from '@/locales/ru.json';

// robots: поисковикам админ-панель не нужна
export const metadata = { title: ru.admin.title, robots: { index: false } };

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
