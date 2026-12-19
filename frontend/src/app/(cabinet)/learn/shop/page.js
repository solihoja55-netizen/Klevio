import { ShopView } from '@/components/cabinet/ShopView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.cabinet.nav.shop);

export default function ShopPage() {
  return <ShopView />;
}
