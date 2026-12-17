import { Field } from './Field';

export function Input({ label, hint, error, ...props }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(field) => <input {...field} {...props} />}
    </Field>
  );
}
