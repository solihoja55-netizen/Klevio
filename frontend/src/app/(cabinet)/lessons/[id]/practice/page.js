import { PracticeView } from '@/components/lesson/practice/PracticeView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.practice.title);

export default async function PracticePage({ params }) {
  const { id } = await params;
  return <PracticeView id={id} />;
}
