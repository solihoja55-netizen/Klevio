import { ResultView } from '@/components/test/ResultView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.result.pageTitle);

export default async function AttemptPage({ params }) {
  const { id } = await params;
  return <ResultView id={id} />;
}
