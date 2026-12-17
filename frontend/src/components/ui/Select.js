import { Field } from './Field';

// options: [{ code, name }]. placeholder — первая строка, выбрать её нельзя
export function Select({ label, hint, error, options, placeholder, ...props }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(field) => (
        <select {...field} {...props}>
          <option value="" disabled>
            {placeholder}
          </option>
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
