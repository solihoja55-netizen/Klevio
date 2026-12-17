import { TestView } from '@/components/test/TestView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.test.pageTitle };

export default async function TestPage({ params }) {
  const { id } = await params;
  return <TestView id={id} />;
}
