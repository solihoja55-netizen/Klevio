import { readdirSync, readFileSync } from 'node:fs';

const FOLDER = new URL('../emails/', import.meta.url);
const DEFAULT_LOCALE = 'en';
const RTL = ['ar', 'fa'];

// Тексты писем лежат на сервере: Render видит только папку backend.
// Проверяет их npm run check-locales во фронтенде
const TEXTS = Object.fromEntries(
  readdirSync(FOLDER).map((file) => [
    file.replace('.json', ''),
    JSON.parse(readFileSync(new URL(file, FOLDER), 'utf8')),
  ]),
);

function getTexts(locale) {
  const code = TEXTS[locale] ? locale : DEFAULT_LOCALE;
  return { code, texts: TEXTS[code] };
}

const fill = (text, minutes) => text.replace('{minutes}', minutes);

// Имени ученика в письме нет намеренно: его пишет сам человек, и на чужую почту
// можно было бы отправить любой текст от имени Klevio
function build(locale, { subject, text, note }, footer, main, mainText) {
  const p = (content, style) => `<p style="margin:0 0 16px;${style ?? ''}">${content}</p>`;
  return {
    subject,
    text: [subject, text, mainText, note, footer].join('\n\n'),
    html: `<!DOCTYPE html>
<html lang="${locale}" dir="${RTL.includes(locale) ? 'rtl' : 'ltr'}">
<body style="margin:0;padding:24px 12px;background:#edf4ff;font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#16294d">
<div style="max-width:480px;margin:0 auto;padding:28px 24px;background:#ffffff;border-radius:18px">
<p style="margin:0 0 20px;color:#0f57c4;font-size:22px;font-weight:bold">Klevio</p>
<h1 style="margin:0 0 12px;font-size:22px;line-height:1.25">${subject}</h1>
${p(text)}
${main}
${p(note)}
${p(footer, 'color:#56698c;font-size:14px;margin-bottom:0')}
</div>
</body>
</html>`,
  };
}

export function makeCodeEmail(locale, { code, minutes }) {
  const { code: lang, texts } = getTexts(locale);
  const parts = { ...texts.code, note: fill(texts.code.note, minutes) };
  const main = `<p dir="ltr" style="margin:0 0 16px;padding:14px;background:#edf4ff;border-radius:12px;font-size:32px;font-weight:bold;letter-spacing:8px;text-align:center">${code}</p>`;
  return build(lang, parts, texts.footer, main, code);
}

export function makeResetEmail(locale, { link, minutes }) {
  const { code: lang, texts } = getTexts(locale);
  const parts = { ...texts.reset, note: fill(texts.reset.note, minutes) };
  const main = `<p style="margin:0 0 16px"><a href="${link}" style="display:inline-block;padding:13px 24px;background:#1668e3;border-radius:12px;color:#ffffff;font-weight:bold;text-decoration:none">${texts.reset.button}</a></p>`;
  return build(lang, parts, texts.footer, main, link);
}
