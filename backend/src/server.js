import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

// Сначала база: без неё сервер не сможет отвечать на запросы
try {
  await connectDB();
  console.log('MongoDB подключена');
} catch (error) {
  console.error('Не удалось подключиться к MongoDB:', error.message);
  process.exit(1);
}

app.listen(env.port, (error) => {
  // Например, порт уже занят другой программой
  if (error) {
    console.error('Не удалось запустить сервер:', error.message);
    process.exit(1);
  }

  console.log(`Сервер запущен: http://localhost:${env.port}`);
});
