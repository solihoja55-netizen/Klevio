import express from 'express';

const app = express();

// Не сообщаем в заголовках, что сервер работает на Express
app.disable('x-powered-by');

// Разбираем JSON из тела запроса в req.body
app.use(express.json());

// Проверка, что сервер работает
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: Math.floor(process.uptime()) });
});

export default app;
