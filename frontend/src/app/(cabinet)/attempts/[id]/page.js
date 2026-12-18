import { ResultView } from '@/components/test/ResultView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.result.pageTitle };

export default async function AttemptPage({ params }) {
  const { id } = await params;
  return <ResultView id={id} />;
}
