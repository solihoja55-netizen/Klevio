'use server';

import { cookies } from 'next/headers';
import { isLocale, LOCALE_COOKIE } from './locales';

const YEAR = 365 * 24 * 60 * 60;

// Server Action: браузер вызывает эту функцию, а выполняет её сервер Next.js.
// Cookie изменилась, поэтому в ответе сразу приходит страница на новом языке.
// React меняет только тексты: поля, тест и партия остаются как были
export async function saveLocale(code) {
  if (!isLocale(code)) {
    throw new Error('Unknown locale');
  }
  (await cookies()).set(LOCALE_COOKIE, code, {
    maxAge: YEAR,
    path: '/',
    sameSite: 'lax',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
  });
}
