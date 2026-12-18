import { FavoritesView } from '@/components/cabinet/FavoritesView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.cabinet.nav.favorites };

export default function FavoritesPage() {
  return <FavoritesView />;
}
