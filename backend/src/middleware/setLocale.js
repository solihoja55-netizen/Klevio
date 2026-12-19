// Язык, на котором человек смотрит сайт. Сайт присылает его в Accept-Language: «uz».
// Тексты уроков на этот язык переводит utils/translations.js
export function setLocale(req, res, next) {
  const [code] = (req.get('Accept-Language') ?? '').toLowerCase().split(/[-,;]/);
  // Только буквы: код языка попадает в имя поля запроса к базе
  req.locale = /^[a-z]{2,3}$/.test(code) ? code : 'ru';
  next();
}
