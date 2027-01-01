import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { identifyClient } from './middleware/identifyClient.js';
import { notFound } from './middleware/notFound.js';
import { apiLimiter, matchLimiter } from './middleware/rateLimit.js';
import { requireDatabase } from './middleware/requireDatabase.js';
import { setLocale } from './middleware/setLocale.js';
import adminRoutes from './routes/adminRoutes.js';
import assignmentRoutes from './routes/assignmentRoutes.js';
import attemptRoutes from './routes/attemptRoutes.js';
import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import chessRoutes from './routes/chessRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import lessonRoutes from './routes/lessonRoutes.js';
import locationRoutes from './routes/locationRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import rewardRoutes from './routes/rewardRoutes.js';
import shopRoutes from './routes/shopRoutes.js';
import testRoutes from './routes/testRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();

// Сколько прокси стоит перед сервером: от этого зависит, какой адрес попадёт в req.ip
app.set('trust proxy', env.trustProxyHops);

// Защитные заголовки. Заодно убирает X-Powered-By, который выдаёт Express
app.use(helmet());

// Браузер разрешит читать ответы только сайту фронтенда.
// credentials: разрешаем отправлять cookie
app.use(cors({ origin: env.clientUrl, credentials: true }));

// Проверка, что сервер работает. Базу не проверяет: если она недоступна, перезапуск сервера не поможет
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: Math.floor(process.uptime()) });
});

// Общий лимит. Стоит до разбора тела, чтобы лишний запрос не тратил ресурсы
app.use('/api', identifyClient, apiLimiter, matchLimiter, requireDatabase, setLocale);

// Стоит до общего express.json(): у админов свой лимит размера
app.use('/api/v1/admin', adminRoutes);

// Разбираем JSON из тела запроса в req.body
app.use(express.json());

// Разбираем cookie в req.cookies
app.use(cookieParser());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/chess', chessRoutes);
app.use('/api/v1/courses', courseRoutes);
app.use('/api/v1/lessons', lessonRoutes);
app.use('/api/v1/tests', testRoutes);
app.use('/api/v1/attempts', attemptRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/assignments', assignmentRoutes);
app.use('/api/v1/rewards', rewardRoutes);
app.use('/api/v1/shop', shopRoutes);
app.use('/api/v1/leaderboard', leaderboardRoutes);
app.use('/api/v1/locations', locationRoutes);

// Порядок важен: эти middleware идут после всех маршрутов
app.use(notFound);
app.use(errorHandler);

export default app;
