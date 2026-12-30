import { env } from '../config/env.js';

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';
const TIMEOUT_MS = 10 * 1000;

// Отправляет письмо через Brevo. Бросает ошибку, если письмо не ушло.
// Через HTTPS, а не SMTP: бесплатный Render закрывает порты SMTP
export async function sendMail({ to, subject, html, text }) {
  if (!env.brevoApiKey || !env.mailFrom) {
    if (env.isProduction) {
      // Само письмо в журнал не пишем: в нём код или ссылка для входа в чужой аккаунт
      throw new Error('не заданы BREVO_API_KEY и MAIL_FROM');
    }
    console.log(`\n——— Письмо (ключа нет, не отправлено) ———\nКому: ${to}\nТема: ${subject}\n\n${text}\n———\n`);
    return;
  }

  const response = await fetch(BREVO_URL, {
    method: 'POST',
    headers: { 'api-key': env.brevoApiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Klevio', email: env.mailFrom },
      to: [{ email: to }],
      subject,
      htmlContent: html,
      textContent: text,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    const answer = await response.json().catch(() => null);
    throw new Error(`Brevo ответил ${response.status} ${answer?.code ?? ''}`);
  }
}
