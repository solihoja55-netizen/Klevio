import { AdminShell } from '@/components/admin/AdminShell';
import { AdminTextsProvider } from '@/context/LocaleContext';
import { getAdminDictionary } from '@/lib/dictionary';

// robots: поисковикам админ-панель не нужна
export async function generateMetadata() {
  const { title } = await getAdminDictionary();
  return { title, robots: { index: false } };
}

// Тексты панели загружаются только здесь, ученики их не получают
export default async function AdminLayout({ children }) {
  return (
    <AdminTextsProvider dictionary={await getAdminDictionary()}>
      <AdminShell>{children}</AdminShell>
    </AdminTextsProvider>
  );
}
