import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useLocale } from '@/context/LocaleContext';

// Поля окна блокировки: причина и срок
export function BlockFields() {
  const { ui } = useLocale();
  const t = ui.admin.user;
  const TERMS = Object.entries(t.terms).map(([code, name]) => ({ code, name }));
  return (
    <>
      <Textarea
        label={t.reason}
        hint={t.reasonHint}
        name="reason"
        rows={3}
        required
        minLength={3}
        maxLength={200}
      />
      <Select
        label={t.term}
        name="days"
        required
        defaultValue=""
        placeholder={t.chooseTerm}
        options={TERMS}
      />
    </>
  );
}
