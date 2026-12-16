// Запуск: npm run create-superadmin
import argon2 from 'argon2';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { registerSchema } from '../validators/authValidator.js';

async function createSuperAdmin() {
  // Те же правила, что и при обычной регистрации
  const result = registerSchema.safeParse({
    name: process.env.SUPER_ADMIN_NAME,
    email: process.env.SUPER_ADMIN_EMAIL,
    password: process.env.SUPER_ADMIN_PASSWORD,
  });

  if (!result.success) {
    const problems = result.error.issues.map(
      (issue) => `- SUPER_ADMIN_${String(issue.path[0]).toUpperCase()}: ${issue.message}`,
    );
    throw new Error(`Проверьте backend/.env:\n${problems.join('\n')}`);
  }

  const { name, email, password } = result.data;

  await connectDB();
  const existing = await User.findOne({ email });

  if (existing?.role === 'superAdmin') {
    console.log('superAdmin с этим email уже есть, ничего не изменено');
    return;
  }

  // Не повышаем чужой аккаунт: его мог заранее создать кто угодно
  if (existing) {
    throw new Error('Этот email занят обычным пользователем, укажите другой');
  }

  await User.create({
    name,
    email,
    passwordHash: await argon2.hash(password),
    role: 'superAdmin',
  });
  console.log('superAdmin создан. Теперь удалите SUPER_ADMIN_PASSWORD из .env');
}

try {
  await createSuperAdmin();
} catch (error) {
  console.error('Ошибка:', error.message);
  process.exitCode = 1;
} finally {
  // Без отключения от базы скрипт не завершится
  await mongoose.disconnect();
}
