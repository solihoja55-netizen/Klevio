import argon2 from 'argon2';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

// Код ошибки MongoDB: нарушен уникальный индекс
const DUPLICATE_KEY = 11000;

export async function registerUser({ name, email, password }) {
  const passwordHash = await argon2.hash(password);

  try {
    // role не передаём: модель сама поставит 'user'
    return await User.create({ name, email, passwordHash });
  } catch (error) {
    if (error.code === DUPLICATE_KEY && error.keyPattern?.email) {
      throw new AppError(409, 'EMAIL_TAKEN', 'Этот email уже занят');
    }
    throw error;
  }
}
