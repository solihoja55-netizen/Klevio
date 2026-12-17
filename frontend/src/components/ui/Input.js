import { Field } from './Field';

export function Input({ label, hideLabel, hint, error, ...props }) {
  return (
    <Field label={label} hideLabel={hideLabel} hint={hint} error={error}>
      {(field) => <input {...field} {...props} />}
    </Field>
  );
}
