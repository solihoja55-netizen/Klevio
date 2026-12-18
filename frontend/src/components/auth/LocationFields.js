import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { SlowNote } from '@/components/ui/SlowNote';
import ru from '@/locales/ru.json';

const t = ru.auth.register;

// Страна и область. locations — результат useApi('/locations'), region — область, выбранная раньше
export function LocationFields({ locations, country, region, regions, onCountryChange, errors }) {
  const { data, error, isLoading, reload } = locations;

  return (
    <>
      <Select
        label={t.country}
        name="country"
        value={country}
        onChange={(event) => onCountryChange(event.target.value)}
        options={data ?? []}
        placeholder={isLoading ? t.countryLoading : t.countryPlaceholder}
        disabled={!data}
        error={error ? t.countryError : errors.country}
      />
      <SlowNote isWaiting={isLoading} />
      {error && <Button onClick={reload}>{ru.common.retry}</Button>}
      {regions.length > 0 && (
        // key: в другой стране выбор области начинается заново
        <Select
          key={country}
          label={t.region}
          name="region"
          defaultValue={region ?? ''}
          options={regions}
          placeholder={t.regionPlaceholder}
          error={errors.region}
        />
      )}
    </>
  );
}
