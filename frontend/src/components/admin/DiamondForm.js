import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SlowNote } from '@/components/ui/SlowNote';
import { useAdmin } from '@/context/AdminContext';
import { useLocale } from '@/context/LocaleContext';
import { useAction } from '@/hooks/useAction';
import { api } from '@/lib/api';
import styles from './Admin.module.css';
import { ErrorText } from './ConfirmDialog';

const EMPTY = { amount: '', reason: '' };

// Правка баланса, видна только superAdmin
export function DiamondForm({ user, onChange }) {
  const { ui } = useLocale();
  const t = ui.admin.user;
  const { showToast } = useAdmin();
  const { isSending, error, run } = useAction();
  const [values, setValues] = useState(EMPTY);
  // Номер правки. Если ответ потерялся и кнопку нажали снова, номер тот же,
  // и сервер не изменит баланс второй раз
  const requestId = useRef(null);

  function change(event) {
    const { name, value } = event.target;
    requestId.current = null; // это уже другая правка
    setValues((old) => ({ ...old, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    requestId.current ??= crypto.randomUUID();
    const isSaved = await run(() =>
      api('POST', `/admin/users/${user._id}/diamonds`, {
        amount: Number(values.amount),
        reason: values.reason,
        requestId: requestId.current,
      }),
    );
    if (isSaved) {
      requestId.current = null;
      setValues(EMPTY);
      showToast(t.diamondsDone);
      onChange();
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Input
        label={t.amount}
        hint={t.amountHint}
        name="amount"
        type="number"
        min={-10000}
        max={10000}
        step={1}
        required
        value={values.amount}
        onChange={change}
        disabled={isSending}
      />
      <Input
        label={t.reason}
        hint={t.diamondReasonHint}
        name="reason"
        required
        minLength={3}
        maxLength={120}
        value={values.reason}
        onChange={change}
        disabled={isSending}
      />
      <ErrorText error={error} />
      <Button type="submit" disabled={isSending}>
        {isSending ? ui.admin.sending : t.changeBalance}
      </Button>
      <SlowNote isWaiting={isSending} />
    </form>
  );
}
