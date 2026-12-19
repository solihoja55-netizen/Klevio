// Отправка запросов без токена. Обычным страницам нужен api.js

const RETRY_EVERY_MS = 3000;
const WAIT_LIMIT_MS = 75 * 1000; // Render просыпается около минуты
const ASLEEP_AFTER_MS = 10 * 60 * 1000; // засыпает он через 15 минут, берём с запасом

// Когда сервер последний раз ответил. 0 — ещё ни разу
let lastAnswerAt = 0;

export class ApiError extends Error {
  // message — для разработчика. Человеку текст по коду подбирает getErrorText (lib/locale.js)
  constructor(status, { code, message, details } = {}) {
    super(message ?? code ?? 'No answer');
    this.status = status; // 0 — ответа не было совсем
    this.code = code;
    // Ошибки полей: [{ field, code, limit }]. У COURSE_NOT_STARTED здесь { courseId }
    this.details = details ?? [];
  }

  // Сервер спит, перезапускается или нет интернета
  get isUnavailable() {
    return [0, 502, 503, 504].includes(this.status);
  }
}

async function sendOnce(method, path, { body, token, keepalive }) {
  let response;
  try {
    response = await fetch(`/api/v1${path}`, {
      method,
      keepalive,
      headers: {
        // На этом языке сервер пришлёт тексты уроков
        'Accept-Language': document.documentElement.lang,
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0);
  }

  // Спящий хостинг может прислать страницу HTML вместо JSON
  const answer = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const error = new ApiError(response.status, answer?.error);
    if (!error.isUnavailable) {
      lastAnswerAt = Date.now();
    }
    throw error;
  }
  lastAnswerAt = Date.now();
  return answer;
}

// Чтение можно повторять сколько угодно: оно ничего не меняет
async function readWithRetry(path, options) {
  const startedAt = Date.now();

  while (true) {
    try {
      return await sendOnce('GET', path, options);
    } catch (error) {
      if (!error.isUnavailable || Date.now() - startedAt > WAIT_LIMIT_MS) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, RETRY_EVERY_MS));
    }
  }
}

// Возвращает ответ целиком: { data, meta }. При ошибке бросает ApiError
export async function send(method, path, options = {}) {
  if (method === 'GET') {
    return readWithRetry(path, options);
  }

  // POST и другие изменения отправляем ровно один раз, иначе действие могло бы выполниться дважды.
  // Поэтому сначала будим сервер безопасным чтением, и только потом отправляем
  if (Date.now() - lastAnswerAt > ASLEEP_AFTER_MS) {
    await readWithRetry('/locations', {});
  }
  return sendOnce(method, path, options);
}
