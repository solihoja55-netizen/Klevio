import crypto from 'node:crypto';
import mongoose from 'mongoose';
import {
  CODE_LIFETIME_MS,
  CODE_MAX_ATTEMPTS,
  CODE_MAX_PER_HOUR,
  CODE_RESEND_MS,
} from '../config/emailRules.js';
import { env } from '../config/env.js';
import { EmailCode } from '../models/EmailCode.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { makeCodeEmail } from '../utils/emailTemplates.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';
import { EQUIPPED_ITEMS } from './equipmentService.js';
import { sendMail } from './mailService.js';

const HOUR_MS = 60 * 60 * 1000;

// Вариантов кода всего миллион, и обычный хеш из украденной базы легко подобрать.
// Поэтому в хеше участвует секрет сервера, которого в базе нет
function hashCode(userId, code) {
  return crypto
    .createHmac('sha256', env.jwtAccessSecret)
    .update(`email-code:${userId}:${code}`)
    .digest('hex');
}

function tooSoon(sentAt, now) {
  const seconds = Math.max(1, Math.ceil((sentAt.getTime() + CODE_RESEND_MS - now) / 1000));
  return new AppError(429, 'EMAIL_CODE_TOO_SOON', 'Новый код можно запросить через минуту', {
    seconds,
  });
}

// Создаёт код и сразу занимает место в лимите. Возвращает сам код
async function issueCode(userId) {
  const now = new Date();
  const code = String(crypto.randomInt(1_000_000)).padStart(6, '0');
  const old = await EmailCode.findOne({ userId });
  const sentAt = (old?.sentAt ?? []).filter((date) => now - date < HOUR_MS);
  const last = sentAt.at(-1);

  if (last && now - last < CODE_RESEND_MS) {
    throw tooSoon(last, now);
  }
  if (sentAt.length >= CODE_MAX_PER_HOUR) {
    throw new AppError(429, 'EMAIL_CODE_LIMIT', 'Слишком много писем, попробуйте через час');
  }

  const fields = {
    codeHash: hashCode(userId, code),
    expiresAt: new Date(now.getTime() + CODE_LIFETIME_MS),
    attempts: 0,
    sentAt: [...sentAt, now],
  };
  if (!old) {
    try {
      await EmailCode.create({ userId, ...fields });
    } catch (error) {
      throw isDuplicateKey(error, 'userId') ? tooSoon(now, now) : error;
    }
    return code;
  }
  // codeHash в условии: из двух запросов сразу письмо отправит только один
  const { modifiedCount } = await EmailCode.updateOne({ userId, codeHash: old.codeHash }, fields);
  if (modifiedCount === 0) {
    throw tooSoon(now, now);
  }
  return code;
}

async function sendCode(user, locale) {
  const code = await issueCode(user._id);
  const minutes = CODE_LIFETIME_MS / 60_000;
  await sendMail({ to: user.email, ...makeCodeEmail(locale, { code, minutes }) });
}

// Сразу после регистрации. Письма не ждём, и его ошибка регистрацию не отменяет:
// код можно запросить ещё раз
export function sendFirstCode(user, locale) {
  sendCode(user, locale).catch((error) => {
    console.error('Письмо с кодом не отправлено:', error.message);
  });
}

// Возвращает, через сколько секунд можно попросить следующий код
export async function resendCode(user, locale) {
  if (user.emailUnconfirmedSince) {
    try {
      await sendCode(user, locale);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      console.error('Письмо с кодом не отправлено:', error.message);
      throw new AppError(500, 'EMAIL_NOT_SENT', 'Письмо не отправилось, попробуйте позже');
    }
  }
  return { seconds: CODE_RESEND_MS / 1000 };
}

export async function confirmEmail(user, code) {
  if (user.emailUnconfirmedSince) {
    // Попытку списываем до проверки, одной операцией: иначе много запросов сразу обошли бы лимит
    const saved = await EmailCode.findOneAndUpdate(
      {
        userId: user._id,
        attempts: mongoose.trusted({ $lt: CODE_MAX_ATTEMPTS }),
        expiresAt: mongoose.trusted({ $gt: new Date() }),
      },
      { $inc: { attempts: 1 } },
    );
    if (!saved) {
      throw new AppError(400, 'EMAIL_CODE_EXPIRED', 'Код больше не действует, запросите новый');
    }
    if (saved.codeHash !== hashCode(user._id, code)) {
      throw new AppError(400, 'EMAIL_CODE_WRONG', 'Неверный код');
    }
    await User.updateOne({ _id: user._id }, { emailUnconfirmedSince: null });
    await EmailCode.deleteOne({ userId: user._id });
  }
  return User.findById(user._id).populate(EQUIPPED_ITEMS);
}
