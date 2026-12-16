# Klevio

Klevio — бесплатная образовательная платформа. Пользователь сам выбирает курс, проходит уроки и тесты, собирает алмазы и участвует в рейтинге.

Это дипломный проект Full Stack.

## Технологии

- Frontend: Next.js, React, CSS Modules
- Backend: Node.js, Express, Mongoose, Zod
- База данных: MongoDB Atlas
- Бот: Telegraf

## Запуск backend

Нужен Node.js 24 или новее.

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Перед запуском укажите в `backend/.env` свою строку `MONGODB_URI` из MongoDB Atlas и добавьте свой IP в **Network Access**. Без базы сервер не запустится. Туда же впишите `JWT_ACCESS_SECRET`, команда для его создания есть в `.env.example`.

Проверка: откройте http://localhost:5000/health. Ответ должен быть таким: `{ "status": "ok", "uptime": 12 }`, где `uptime` — время работы сервера в секундах.
