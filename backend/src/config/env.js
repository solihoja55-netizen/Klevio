import { z } from 'zod';

// Какими должны быть переменные окружения
const envSchema = z.object({
  // В process.env всё хранится строками, coerce превращает "5000" в число
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z
    .string('не задана')
    .regex(/^mongodb(\+srv)?:\/\//, 'должна начинаться с mongodb:// или mongodb+srv://'),
  JWT_ACCESS_SECRET: z.string('не задана').min(32, 'должна быть не короче 32 символов'),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error('Ошибка в переменных окружения (проверьте backend/.env):');
  // Выводим только имя переменной и причину, но не значение: там может быть пароль
  for (const issue of result.error.issues) {
    console.error(`- ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = {
  port: result.data.PORT,
  mongodbUri: result.data.MONGODB_URI,
  jwtAccessSecret: result.data.JWT_ACCESS_SECRET,
};
