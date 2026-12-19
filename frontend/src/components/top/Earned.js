import { Diamond } from '@/components/ui/Diamond';
import { useLocale } from '@/context/LocaleContext';

export function Earned({ count }) {
  const { ui, formatNumber } = useLocale();
  return (
    <>
      {formatNumber(count)} <Diamond />
      <span className="visually-hidden">{ui.header.diamonds}</span>
    </>
  );
}
