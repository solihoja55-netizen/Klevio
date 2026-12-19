import { ShopAdminView } from '@/components/admin/ShopAdminView';
import { adminTitleOf } from '@/lib/dictionary';

export const generateMetadata = adminTitleOf((admin) => admin.nav.shop);

export default function AdminShopPage() {
  return <ShopAdminView />;
}
