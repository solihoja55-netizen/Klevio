import app from './app.js';
import { env } from './config/env.js';

app.listen(env.port, (error) => {
  // Например, порт уже занят другой программой
  if (error) {
    console.error('Не удалось запустить сервер:', error.message);
    process.exit(1);
  }

  console.log(`Сервер запущен: http://localhost:${env.port}`);
});
