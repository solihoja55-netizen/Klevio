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

Перед запуском укажите в `backend/.env` свою строку `MONGODB_URI` из MongoDB Atlas и добавьте свой IP в **Network Access**. Туда же впишите `JWT_ACCESS_SECRET` и `CLIENT_URL`, пояснения есть в `.env.example`.

Если логин или пароль базы неверный, сервер завершится с ошибкой. Если база временно недоступна, он запустится, будет отвечать на запросы к API кодом 503 и повторять подключение.

Проверка: откройте http://localhost:5000/health. Ответ должен быть таким: `{ "status": "ok", "uptime": 12 }`, где `uptime` — время работы сервера в секундах.

## Переменные окружения

Хранятся в `backend/.env` на компьютере и в разделе **Environment** на Render. В репозиторий значения не попадают.

| Переменная | Нужна | Что это |
| --- | --- | --- |
| `MONGODB_URI` | обязательно | Строка подключения к MongoDB Atlas |
| `JWT_ACCESS_SECRET` | обязательно | Секрет для подписи Access Token, от 32 символов. На Render свой, не такой, как на компьютере |
| `CLIENT_URL` | обязательно | Адрес фронтенда для CORS |
| `PORT` | нет | Порт сервера, по умолчанию 5000. Render задаёт его сам |
| `TRUST_PROXY_HOPS` | на Render | Число прокси перед сервером, по умолчанию 0 |
| `PROXY_SECRET` | вместе с Vercel | Общий секрет backend и Next.js, от 32 символов. Без него IP от Next.js не принимается |
| `LOG_PROXY_CHAIN` | нет | Временная. `true` показывает в логах цепочку прокси |
| `SUPER_ADMIN_NAME`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD` | для скрипта | Данные для `npm run create-superadmin`. На Render не нужны |

## Публикация backend на Render

1. В Render нажмите **New → Web Service** и подключите репозиторий.
2. Заполните поля:

   | Поле | Значение |
   | --- | --- |
   | Language | `Node` |
   | Branch | `main` |
   | Root Directory | `backend` |
   | Build Command | `npm ci` |
   | Start Command | `node src/server.js` |
   | Instance Type | Free |
   | Health Check Path (в Advanced) | `/health` |

   Запускаем `node` напрямую, без npm: тогда сигнал остановки SIGTERM точно дойдёт до сервера.
3. В **Environment** добавьте `MONGODB_URI`, `JWT_ACCESS_SECRET` (новый) и `CLIENT_URL` (пока фронтенда нет, подойдёт `http://localhost:3000`). Ещё добавьте `NODE_VERSION` со значением `24`. `PORT` не задавайте.
4. В Render откройте **Connect → Outbound** и добавьте эти адреса в MongoDB Atlas, раздел **Network Access**. Иначе база не пустит сервер.
5. Запустите деплой и откройте `https://АДРЕС.onrender.com/health`.

На бесплатном тарифе сервер засыпает через 15 минут без запросов и просыпается около минуты.

### Как измерить TRUST_PROXY_HOPS

1. Добавьте в Environment `LOG_PROXY_CHAIN` со значением `true` и дождитесь перезапуска.
2. Узнайте свой внешний IP, например на https://api.ipify.org.
3. Отправьте запрос напрямую на Render с поддельным IP (в PowerShell пишите `curl.exe`):

   ```bash
   curl -4 -H "X-Forwarded-For: 1.2.3.4" https://АДРЕС.onrender.com/api/v1/categories
   ```

4. Найдите в логах строку «Цепочка прокси». В `xForwardedFor` посчитайте справа налево, начиная с 1, на каком месте стоит ваш настоящий IP. Это и есть нужное число. Например, для `1.2.3.4, ВАШ_IP, 10.0.0.1` это 2.
5. Запишите число в `TRUST_PROXY_HOPS` и повторите запрос. В `reqIp` должен быть ваш настоящий IP, а не `1.2.3.4`. Если вашего IP в цепочке нет, оставьте 0 и разберитесь, прежде чем менять число.
6. Удалите `LOG_PROXY_CHAIN`.

Число больше нужного опасно: посетитель сможет подделать IP и обойти лимиты.

## Создание superAdmin

Заполните в `backend/.env` переменные `SUPER_ADMIN_NAME`, `SUPER_ADMIN_EMAIL` и `SUPER_ADMIN_PASSWORD`, затем выполните в папке `backend`:

```bash
npm run create-superadmin
```

После этого удалите пароль из `.env`.

## Начальные данные

```bash
npm run seed
```

Команда создаёт 10 разделов, 30 языковых курсов и 6 курсов шахмат со статусом `soon`, а также 8 товаров магазина. Повторный запуск не создаёт копий и не меняет то, что уже есть.

Для проверки можно добавить один тестовый урок в курс «Английский A0». На настоящем сайте эту команду не запускайте:

```bash
npm run seed:test-lesson
```
