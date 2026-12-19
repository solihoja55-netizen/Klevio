// Ошибка API → { поле: ошибка поля }. Ключ form — ошибка всей формы.
// Храним коды, а не тексты: тогда ошибка переводится вместе со страницей.
// fields — какие поля есть в форме
export function toFieldErrors(error, fields) {
  if (error.code === 'EMAIL_TAKEN') {
    return { email: error };
  }

  const errors = {};
  for (const detail of getDetails(error)) {
    const key = fields.includes(detail.field) ? detail.field : 'form';
    errors[key] ??= detail; // у одного поля показываем одну ошибку
  }
  return Object.keys(errors).length > 0 ? errors : { form: error };
}

// Ошибки полей: [{ field, code, limit }]. У некоторых ошибок details — объект, там полей нет
export function getDetails(error) {
  return Array.isArray(error.details) ? error.details : [];
}
