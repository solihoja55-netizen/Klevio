import { ShopView } from '@/components/cabinet/ShopView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.cabinet.nav.shop };

export default function ShopPage() {
  return <ShopView />;
}
