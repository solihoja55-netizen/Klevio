import { send } from './send';

// Access Token живёт 15 минут и хранится только здесь, в памяти вкладки.
// Refresh Token лежит в HttpOnly cookie, JavaScript его не видит
const TOKEN_LIFETIME_MS = 14 * 60 * 1000; // обновляем на минуту раньше

let accessToken = null;
let userId = null; // чей это токен
let expiresAt = 0;
let refreshing = null; // обновление, которое уже идёт
let listener = () => {};

// Пометка «в этом браузере вошли». Это не токен, секрета в ней нет.
// Без неё гость при каждом открытии сайта зря спрашивал бы сервер.
// По ней же другие вкладки узнают о входе и выходе
const MARK = 'klevio-session';

function hasMark() {
  try {
    return localStorage.getItem(MARK) !== null;
  } catch {
    return true; // хранилище запрещено: спросим сервер
  }
}

function setMark(value) {
  try {
    if (value) {
      localStorage.setItem(MARK, value);
    } else {
      localStorage.removeItem(MARK);
    }
  } catch {
    // Без хранилища не работает только связь между вкладками
  }
}

// Вкладки меняют сессию по очереди. Иначе две вкладки отправили бы один и тот же
// Refresh Token, и сервер принял бы второй за украденный
function inTurn(work) {
  return navigator.locks ? navigator.locks.request(MARK, work) : work();
}

function startSession({ data }) {
  accessToken = data.accessToken;
  userId = data.user._id;
  expiresAt = Date.now() + TOKEN_LIFETIME_MS;
  listener(data.user);
}

function forgetSession() {
  accessToken = null;
  userId = null;
  expiresAt = 0;
  listener(null);
}

async function requestNewToken() {
  const options = { keepalive: true }; // запрос закончится, даже если страницу закрыли
  try {
    return await send('POST', '/auth/refresh', options);
  } catch (error) {
    if (error.status !== 401) {
      throw error;
    }
    // Страницу могли перезагрузить посреди обновления: сервер уже выдал новую cookie,
    // но браузер ещё не успел её получить. Даём ему время и пробуем один раз.
    // 401 значит, что первый запрос ничего не изменил, поэтому повтор безопасен
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return send('POST', '/auth/refresh', options);
  }
}

// Получает новый Access Token. Если сессии больше нет, человек становится гостем
export function refreshSession() {
  refreshing ??= inTurn(async () => {
    // Пока ждали очереди, в другой вкладке могли выйти
    if (!hasMark()) {
      forgetSession();
      return;
    }
    try {
      startSession(await requestNewToken());
    } catch (error) {
      if (error.status !== 401) {
        throw error; // сервер не ответил: это не выход
      }
      setMark(null);
      forgetSession();
    }
  }).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

// Действующий токен или null для гостя
export async function getAccessToken() {
  if (hasMark() && Date.now() >= expiresAt) {
    await refreshSession();
  }
  return accessToken;
}

export function getSessionUserId() {
  return userId;
}

async function enter(path, body) {
  await inTurn(async () => {
    startSession(await send('POST', path, { body }));
    setMark(String(Date.now())); // новое значение заметят другие вкладки
  });
}

export function login(values) {
  return enter('/auth/login', values);
}

export function register(values) {
  return enter('/auth/register', values);
}

export function logout() {
  return inTurn(async () => {
    await send('POST', '/auth/logout', { keepalive: true });
    setMark(null);
    forgetSession();
  });
}

// onUser получает пользователя или null при каждом входе, обновлении и выходе.
// Возвращает функцию, которая всё отключает
export function watchSession(onUser) {
  function handleStorage(event) {
    if (event.key !== MARK && event.key !== null) {
      return;
    }
    if (hasMark()) {
      refreshSession().catch(() => {}); // в другой вкладке вошли
    } else {
      forgetSession(); // в другой вкладке вышли
    }
  }

  listener = onUser;
  window.addEventListener('storage', handleStorage);
  return () => {
    listener = () => {};
    window.removeEventListener('storage', handleStorage);
  };
}
