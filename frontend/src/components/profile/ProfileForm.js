import { useState } from 'react';
import { LocationFields } from '@/components/auth/LocationFields';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SlowNote } from '@/components/ui/SlowNote';
import { useAuth } from '@/context/AuthContext';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import { toFieldErrors } from '@/lib/errors';
import styles from './ProfileForm.module.css';

// Имя, страна и область. От страны и области зависит, в каком топе ученик
export function ProfileForm() {
  const { ui, getErrorText } = useLocale();
  const t = ui.profile;
  const { updateUser } = useAuth();
  const { user, showToast } = useCabinet();
  const locations = useApi('/locations');
  const [country, setCountry] = useState(user.country ?? '');
  const [errors, setErrors] = useState({});
  const [isSending, setIsSending] = useState(false);
  const regions = locations.data?.find((item) => item.code === country)?.regions ?? [];

  async function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const region = data.get('region') || null;
    if (regions.length > 0 && !region) {
      setErrors({ region: { code: 'REGION_REQUIRED' } });
      return;
    }

    setErrors({});
    setIsSending(true);
    try {
      const values = { name: data.get('name'), country: country || null, region };
      const { data: saved } = await api('PATCH', '/users/me', values);
      updateUser(saved);
      showToast(t.saved);
    } catch (error) {
      setErrors(toFieldErrors(error, ['name', 'country', 'region']));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <Input
        label={ui.auth.register.name}
        name="name"
        autoComplete="name"
        maxLength={50}
        defaultValue={user.name}
        error={errors.name}
      />
      <LocationFields
        locations={locations}
        country={country}
        region={country === user.country ? user.region : null}
        onCountryChange={setCountry}
        errors={errors}
      />
      {errors.form && (
        <p className={styles.error} role="alert">
          {getErrorText(errors.form)}
        </p>
      )}
      {/* Пока стран нет, сохранять нельзя: область пришла бы пустой и стёрлась */}
      <Button type="submit" disabled={isSending || !locations.data}>
        {isSending ? t.saving : t.save}
      </Button>
      <div>
        <SlowNote isWaiting={isSending} />
      </div>
    </form>
  );
}
