import { Field } from './Field';

export function Textarea({ label, hideLabel, hint, error, ...props }) {
  return (
    <Field label={label} hideLabel={hideLabel} hint={hint} error={error}>
      {(field) => <textarea {...field} {...props} />}
    </Field>
  );
}
