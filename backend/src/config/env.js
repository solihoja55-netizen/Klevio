import { z } from 'zod';

// Пустая строка в .env означает то же, что и отсутствие переменной
function optional(schema) {
  return z.preprocess((value) => (value === '' ? undefined : value), schema);
}

// Какими должны быть переменные окружения
const envSchema = z.object({
  // В process.env всё хранится строками, coerce превращает "5000" в число
  PORT: optional(z.coerce.number().int().min(1).max(65535).default(5000)),
  MONGODB_URI: z
    .string('не задана')
    .regex(/^mongodb(\+srv)?:\/\//, 'должна начинаться с mongodb:// или mongodb+srv://'),
  JWT_ACCESS_SECRET: z.string('не задана').min(32, 'должна быть не короче 32 символов'),
  CLIENT_URL: z.url({ protocol: /^https?$/, error: 'должна быть адресом сайта, например http://localhost:3000' }),
  // Сколько прокси стоит перед сервером. Только число: с true можно подделать IP
  TRUST_PROXY_HOPS: optional(
    z.string().regex(/^\d$/, 'должна быть целым числом от 0 до 9').default('0').transform(Number),
  ),
  // Секрет, по которому узнаём запросы от нашего Next.js. Не задан — заголовку с IP не верим
  PROXY_SECRET: optional(z.string().min(32, 'должна быть не короче 32 символов').optional()),
  // Письма. Нет ключа — на компьютере письмо выводится в консоль
  BREVO_API_KEY: optional(z.string().optional()),
  MAIL_FROM: optional(z.email('должна быть адресом почты').optional()),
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
  // origin убирает лишний слеш в конце: браузер присылает адрес без него
  clientUrl: new URL(result.data.CLIENT_URL).origin,
  trustProxyHops: result.data.TRUST_PROXY_HOPS,
  proxySecret: result.data.PROXY_SECRET,
  brevoApiKey: result.data.BREVO_API_KEY,
  mailFrom: result.data.MAIL_FROM,
  // RENDER ставит сам хостинг
  isProduction: Boolean(process.env.RENDER) || process.env.NODE_ENV === 'production',
};
