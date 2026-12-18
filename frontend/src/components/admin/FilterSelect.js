import { Field } from '@/components/ui/Field';

// Фильтр списка. В отличие от ui/Select первую строку («Все разделы») можно выбрать снова
export function FilterSelect({ label, all, options, ...props }) {
  return (
    <Field label={label}>
      {(field) => (
        <select {...field} {...props}>
          <option value="">{all}</option>
          {options.map(({ code, name }) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
