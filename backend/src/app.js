import cookieParser from 'cookie-parser';
import express from 'express';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();

// Не сообщаем в заголовках, что сервер работает на Express
app.disable('x-powered-by');

// Разбираем JSON из тела запроса в req.body
app.use(express.json());

// Разбираем cookie в req.cookies
app.use(cookieParser());

// Проверка, что сервер работает
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: Math.floor(process.uptime()) });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);

// Порядок важен: эти middleware идут после всех маршрутов
app.use(notFound);
app.use(errorHandler);

export default app;
