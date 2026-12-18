import { ShopAdminView } from '@/components/admin/ShopAdminView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.admin.nav.shop };

export default function AdminShopPage() {
  return <ShopAdminView />;
}
