import { useState } from 'react';
import { LocationFields } from '@/components/auth/LocationFields';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SlowNote } from '@/components/ui/SlowNote';
import { useAuth } from '@/context/AuthContext';
import { useCabinet } from '@/context/CabinetContext';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import ru from '@/locales/ru.json';
import styles from './ProfileForm.module.css';

const t = ru.profile;

// Имя, страна и область. От страны и области зависит, в каком топе ученик
export function ProfileForm() {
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
      setErrors({ region: ru.auth.register.regionRequired });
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
      const fields = Array.isArray(error.details) ? error.details : [];
      const byField = Object.fromEntries(fields.map(({ field, message }) => [field, message]));
      setErrors(fields.length > 0 ? byField : { form: error.message });
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <Input
        label={ru.auth.register.name}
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
        regions={regions}
        onCountryChange={setCountry}
        errors={errors}
      />
      {errors.form && (
        <p className={styles.error} role="alert">
          {errors.form}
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
