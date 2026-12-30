import { ReviewView } from '@/components/cabinet/review/ReviewView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.review.title);

export default function ReviewPage() {
  return <ReviewView />;
}
