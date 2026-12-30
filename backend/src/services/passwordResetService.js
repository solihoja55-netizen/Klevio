import crypto from 'node:crypto';
import argon2 from 'argon2';
import mongoose from 'mongoose';
import { RESET_LIFETIME_MS } from '../config/emailRules.js';
import { env } from '../config/env.js';
import { EmailCode } from '../models/EmailCode.js';
import { PasswordReset } from '../models/PasswordReset.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { makeResetEmail } from '../utils/emailTemplates.js';
import { runInTransaction } from '../utils/runInTransaction.js';
import { sendMail } from './mailService.js';
import { hashToken } from './tokenService.js';

async function sendLink(email, locale) {
  const user = await User.findOne({ email }).select('email');
  if (!user) {
    return;
  }
  const token = crypto.randomBytes(32).toString('base64url');
  await PasswordReset.create({
    userId: user._id,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + RESET_LIFETIME_MS),
  });
  const link = `${env.clientUrl}/reset-password?token=${token}`;
  const minutes = RESET_LIFETIME_MS / 60_000;
  await sendMail({ to: user.email, ...makeResetEmail(locale, { link, minutes }) });
}

// Ничего не возвращает и никого не ждёт: ни по ответу, ни по его скорости
// нельзя понять, есть ли такая почта. Ошибка попадает только в журнал сервера
export function requestReset(email, locale) {
  sendLink(email, locale).catch((error) => {
    console.error('Письмо для сброса пароля не отправлено:', error.message);
  });
}

function invalidLink() {
  return new AppError(400, 'RESET_LINK_INVALID', 'Ссылка уже использована или устарела');
}

export async function resetPassword(token, password) {
  const active = { tokenHash: hashToken(token), expiresAt: mongoose.trusted({ $gt: new Date() }) };
  // Сначала дешёвая проверка: argon2 медленный, для чужих ссылок его не запускаем
  if (!(await PasswordReset.exists(active))) {
    throw invalidLink();
  }
  const passwordHash = await argon2.hash(password);

  await runInTransaction(async (session) => {
    // Нашли и удалили одной операцией: ссылка сработает один раз
    const reset = await PasswordReset.findOneAndDelete(active, { session });
    if (!reset) {
      throw invalidLink();
    }
    const { userId } = reset;
    await User.updateOne(
      { _id: userId },
      {
        passwordHash,
        passwordChangedAt: new Date(), // старые Access Token перестают работать
        emailUnconfirmedSince: null, // письмо дошло, значит, почта настоящая
      },
      { session },
    );
    await RefreshToken.deleteMany({ userId }, { session });
    await PasswordReset.deleteMany({ userId }, { session });
    await EmailCode.deleteMany({ userId }, { session });
  });
}
