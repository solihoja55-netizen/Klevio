import mongoose from 'mongoose';
import app from './app.js';
import { connectDB, isPermanentDbError } from './config/db.js';
import { env } from './config/env.js';

const DB_RETRY_MS = 5 * 1000;
const SHUTDOWN_TIMEOUT_MS = 25 * 1000; // Render ждёт 30 секунд, потом убивает процесс

let server = null;
let isShuttingDown = false;

// Возвращает true, если подключились. С неверным паролем повторять бесполезно, сразу выходим
async function tryConnectDB() {
  try {
    await connectDB();
    console.log('MongoDB подключена');
    return true;
  } catch (error) {
    if (isShuttingDown) {
      return false;
    }
    console.error('Не удалось подключиться к MongoDB:', error.message);
    if (isPermanentDbError(error)) {
      console.error('Проверьте логин, пароль и адрес в MONGODB_URI');
      process.exit(1);
    }
    return false;
  }
}

// После первого успеха драйвер сам восстанавливает связь, если она оборвётся
async function retryConnectDB() {
  while (!isShuttingDown) {
    await new Promise((resolve) => setTimeout(resolve, DB_RETRY_MS));
    if (isShuttingDown || (await tryConnectDB())) {
      return;
    }
  }
}

// Хостинг присылает SIGTERM перед остановкой, Ctrl+C присылает SIGINT
async function shutdown(signal) {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;
  console.log(`${signal}: останавливаем сервер`);

  // unref: сам таймер не мешает процессу закончиться раньше
  setTimeout(() => {
    console.error('Не успели завершиться вовремя, выходим принудительно');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS).unref();

  try {
    if (server) {
      // Новые соединения не принимаем, начатые запросы доводим до конца.
      // Клиенты держат соединения открытыми, поэтому освободившиеся закрываем сами
      const closeIdle = setInterval(() => server.closeIdleConnections(), 500);
      await new Promise((resolve) => server.close(resolve));
      clearInterval(closeIdle);
    }
    // Базу закрываем последней: она нужна незаконченным запросам
    await mongoose.disconnect();
    console.log('Сервер остановлен');
    process.exit(0);
  } catch (error) {
    console.error('Ошибка при остановке:', error.message);
    process.exit(1);
  }
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Первая попытка до открытия порта: с неверным паролем деплой сразу будет неудачным.
// Если база просто недоступна, запускаемся без неё: /health работает, API отвечает 503
const isConnected = await tryConnectDB();

if (!isShuttingDown) {
  server = app.listen(env.port, (error) => {
    // Например, порт уже занят другой программой
    if (error) {
      console.error('Не удалось запустить сервер:', error.message);
      process.exit(1);
    }

    console.log(`Сервер запущен, порт ${env.port}`);
  });

  if (!isConnected) {
    retryConnectDB();
  }
}
