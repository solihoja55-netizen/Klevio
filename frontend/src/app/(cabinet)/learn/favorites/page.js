import { FavoritesView } from '@/components/cabinet/FavoritesView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.cabinet.nav.favorites);

export default function FavoritesPage() {
  return <FavoritesView />;
}
