# Klevio

Klevio — бесплатная образовательная платформа. Пользователь сам выбирает курс, проходит уроки и тесты, собирает алмазы и участвует в рейтинге.

Это дипломный проект Full Stack.

- Сайт: https://klevio-nine.vercel.app
- API: https://klevio.onrender.com (проверка: [/health](https://klevio.onrender.com/health))

Макеты кабинета ученика и панели администратора лежат в папке `design`, их можно открыть в браузере.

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

## Запуск frontend

Нужен Node.js 24 или новее. Откройте второй терминал:

```bash
cd frontend
npm install
npm run dev
```

Для входа и регистрации одновременно должен работать backend (первый терминал). Если он запущен не на порту 5000, создайте `frontend/.env.local` по образцу `frontend/.env.example`.

Сайт откроется по адресу http://localhost:3000. Страница http://localhost:3000/ui-kit показывает кнопки, поля и состояния загрузки, ошибки и пустого списка. Она работает только при разработке.

## Переменные окружения

### Backend

Хранятся в `backend/.env` на компьютере и в разделе **Environment** на Render. В репозиторий значения не попадают.

| Переменная | Нужна | Что это |
| --- | --- | --- |
| `MONGODB_URI` | обязательно | Строка подключения к MongoDB Atlas |
| `JWT_ACCESS_SECRET` | обязательно | Секрет для подписи Access Token, от 32 символов. На Render свой, не такой, как на компьютере |
| `CLIENT_URL` | обязательно | Адрес фронтенда для CORS |
| `PORT` | нет | Порт сервера, по умолчанию 5000. Render задаёт его сам |
| `TRUST_PROXY_HOPS` | на Render | Число прокси перед сервером, по умолчанию 0. На Render `3` |
| `PROXY_SECRET` | вместе с Vercel | Общий секрет backend и Next.js, от 32 символов. Без него IP от Next.js не принимается |
| `SUPER_ADMIN_NAME`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD` | для скрипта | Данные для `npm run create-superadmin`. На Render не нужны |

### Frontend

Хранятся в `frontend/.env.local` на компьютере и в разделе **Environment Variables** на Vercel.

| Переменная | Нужна | Что это |
| --- | --- | --- |
| `BACKEND_URL` | на Vercel | Адрес backend без `/` в конце. На компьютере по умолчанию `http://localhost:5000` |
| `PROXY_SECRET` | на Vercel | Такой же, как на Render. Не добавляйте к имени `NEXT_PUBLIC_`: тогда секрет попал бы в браузер |

Как это работает: браузер обращается только к `/api/v1/...` на адресе сайта, а Next.js передаёт запрос в backend. К нему он добавляет `PROXY_SECRET` и IP посетителя, который определил Vercel. После публикации проверьте, что IP нельзя подделать: запрос с заголовком `X-Forwarded-For: 1.2.3.4` должен считаться в лимитах по настоящему адресу.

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

### TRUST_PROXY_HOPS

На Render нужно `TRUST_PROXY_HOPS=3`, проверено: с этим значением сервер видит настоящий IP посетителя, а не поддельный из заголовка `X-Forwarded-For`.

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

Команда создаёт 10 разделов, 109 курсов со статусом `soon` (30 языковых, 6 шахматных и 73 обычных со значками) и 18 товаров магазина. Повторный запуск не создаёт копий.

В том, что уже есть, команда меняет только две вещи: добавляет значок курсу, у которого его нет, и заменяет старого героя `knight` на `queen`. Если переименовать курс, следующий запуск создаст его заново под старым названием.

Чтобы ученики могли начать курс, в нём должны быть уроки, а статус должен быть `published`.

### Шахматные задачи

Задачи дня лежат в `backend/src/utils/chessPuzzles.js`. Если вы их меняли, проверьте, что в каждой ровно один мат в один ход (база для этого не нужна):

```bash
npm run check-puzzles
```

### Тестовый урок

Для проверки можно добавить один тестовый урок в курс «Английский A0». На настоящем сайте эту команду не запускайте:

```bash
npm run seed:test-lesson
```
