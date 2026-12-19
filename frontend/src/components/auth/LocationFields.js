import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { SlowNote } from '@/components/ui/SlowNote';
import { useLocale } from '@/context/LocaleContext';

// Страна и область. locations — результат useApi('/locations'), region — область, выбранная раньше
export function LocationFields({ locations, country, region, onCountryChange, errors }) {
  const { ui, translateLocations } = useLocale();
  const t = ui.auth.register;
  const { error, isLoading, reload } = locations;
  const countries = locations.data && translateLocations(locations.data);
  const names = countries?.find((item) => item.code === country)?.regions ?? [];

  return (
    <>
      <Select
        label={t.country}
        name="country"
        value={country}
        onChange={(event) => onCountryChange(event.target.value)}
        options={countries ?? []}
        placeholder={isLoading ? t.countryLoading : t.countryPlaceholder}
        disabled={!countries}
        error={error ? { code: 'LOCATIONS_ERROR' } : errors.country}
      />
      <SlowNote isWaiting={isLoading} />
      {error && <Button onClick={reload}>{ui.common.retry}</Button>}
      {names.length > 0 && (
        // key: в другой стране выбор области начинается заново
        <Select
          key={country}
          label={t.region}
          name="region"
          defaultValue={region ?? ''}
          options={names}
          placeholder={t.regionPlaceholder}
          error={errors.region}
        />
      )}
    </>
  );
}
