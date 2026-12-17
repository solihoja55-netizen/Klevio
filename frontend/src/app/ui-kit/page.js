import { notFound } from 'next/navigation';
import ru from '@/locales/ru.json';
import { UiKit } from './UiKit';

export const metadata = { title: ru.uiKit.title };

// Страница только для разработки: посмотреть все детали сразу
export default function UiKitPage() {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }
  return <UiKit />;
}
