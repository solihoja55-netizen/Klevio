import { notFound } from 'next/navigation';
import { titleOf } from '@/lib/dictionary';
import { UiKit } from './UiKit';

export const generateMetadata = titleOf((ui) => ui.uiKit.title);

// Страница только для разработки: посмотреть все детали сразу
export default function UiKitPage() {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }
  return <UiKit />;
}
