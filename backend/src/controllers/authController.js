import * as authService from '../services/authService.js';
import { confirmEmail as confirm, resendCode } from '../services/emailCodeService.js';
import * as passwordResetService from '../services/passwordResetService.js';
import { REFRESH_TOKEN_LIFETIME_MS } from '../services/tokenService.js';

const refreshCookieOptions = {
  httpOnly: true, // JavaScript в браузере не может прочитать cookie
  secure: true, // только HTTPS, для localhost браузеры делают исключение
  sameSite: 'lax', // чужой сайт не отправит cookie своим POST-запросом
  path: '/api/v1/auth', // cookie нужна только адресам auth
};

// Refresh Token уходит в cookie, остальное в тело ответа
function sendSession(res, status, { user, accessToken, refreshToken }) {
  res
    .status(status)
    .cookie('refreshToken', refreshToken, {
      ...refreshCookieOptions,
      maxAge: REFRESH_TOKEN_LIFETIME_MS,
    })
    .json({ data: { user, accessToken } });
}

// Express 5 сам передаёт ошибки из async-функций в errorHandler
export async function register(req, res) {
  sendSession(res, 201, await authService.registerUser(req.body, req.locale));
}

export async function login(req, res) {
  sendSession(res, 200, await authService.loginUser(req.body));
}

// При ошибке cookie не удаляем: другая вкладка могла уже получить новую
export async function refresh(req, res) {
  sendSession(res, 200, await authService.refreshSession(req.cookies.refreshToken));
}

// Подтверждение почты. req.user загрузил requireAuth
export async function confirmEmail(req, res) {
  res.json({ data: await confirm(req.user, req.body.code) });
}

export async function sendEmailCode(req, res) {
  res.json({ data: await resendCode(req.user, req.locale) });
}

// Ответ всегда один и тот же, есть такая почта или нет
export function forgotPassword(req, res) {
  passwordResetService.requestReset(req.body.email, req.locale);
  res.status(202).json({ data: { accepted: true } });
}

export async function resetPassword(req, res) {
  await passwordResetService.resetPassword(req.body.token, req.body.password);
  res.clearCookie('refreshToken', refreshCookieOptions).status(204).end();
}

export async function logout(req, res) {
  await authService.logoutUser(req.cookies.refreshToken);
  res.clearCookie('refreshToken', refreshCookieOptions).status(204).end();
}
