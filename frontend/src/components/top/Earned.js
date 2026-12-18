import { Diamond } from '@/components/ui/Diamond';
import ru from '@/locales/ru.json';

export function Earned({ count }) {
  return (
    <>
      {count} <Diamond />
      <span className="visually-hidden">{ru.header.diamonds}</span>
    </>
  );
}
