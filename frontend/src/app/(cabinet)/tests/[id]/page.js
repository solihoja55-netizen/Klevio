import { TestView } from '@/components/test/TestView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.test.pageTitle);

export default async function TestPage({ params }) {
  const { id } = await params;
  return <TestView id={id} />;
}
