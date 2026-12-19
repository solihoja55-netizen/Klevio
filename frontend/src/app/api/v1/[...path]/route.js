// Прокси. Браузер обращается к /api/v1/... на нашем сайте, а мы передаём запрос в Express.
// Файл работает только на сервере, поэтому PROXY_SECRET в браузер не попадает

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

// Vercel остановит функцию через 60 секунд. Заканчиваем чуть раньше, чтобы успеть ответить самим.
// Спящий Render обычно просыпается быстрее
export const maxDuration = 60;
const TIMEOUT_MS = 55 * 1000;

// Передаём только эти заголовки. Поддельные X-Klevio-* и X-Forwarded-For из браузера дальше не идут
const REQUEST_HEADERS = ['accept-language', 'authorization', 'content-type', 'cookie'];
const RESPONSE_HEADERS = ['content-type', 'retry-after', 'ratelimit', 'ratelimit-policy'];

function makeRequestHeaders(request) {
  const headers = new Headers();
  for (const name of REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) {
      headers.set(name, value);
    }
  }

  // Переменную VERCEL ставит сам хостинг. Только там X-Forwarded-For можно верить:
  // Vercel заменяет то, что прислал браузер. На компьютере IP не передаём
  const clientIp = process.env.VERCEL && request.headers.get('x-forwarded-for');
  if (clientIp && process.env.PROXY_SECRET) {
    headers.set('X-Klevio-Client-IP', clientIp.split(',')[0].trim());
    headers.set('X-Klevio-Proxy-Secret', process.env.PROXY_SECRET);
  }
  return headers;
}

function errorResponse(status, code) {
  return Response.json(
    { error: { code, message: 'Backend does not answer' } },
    { status, headers: { 'Cache-Control': 'no-store' } },
  );
}

async function proxy(request) {
  const { pathname, search } = new URL(request.url);
  const hasBody = request.method !== 'GET';
  let answer;

  try {
    answer = await fetch(BACKEND_URL + pathname + search, {
      method: request.method,
      headers: makeRequestHeaders(request),
      body: hasBody ? await request.arrayBuffer() : undefined,
      cache: 'no-store',
      redirect: 'manual',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    if (error.name === 'TimeoutError') {
      return errorResponse(504, 'BACKEND_TIMEOUT');
    }
    console.error('Прокси: backend недоступен.', error.cause?.code ?? error.message);
    return errorResponse(502, 'BACKEND_UNAVAILABLE');
  }

  const headers = new Headers({ 'Cache-Control': 'no-store' });
  for (const name of RESPONSE_HEADERS) {
    const value = answer.headers.get(name);
    if (value) {
      headers.set(name, value);
    }
  }
  // Set-Cookie передаём как есть: путь /api/v1/auth совпадает с адресом в браузере
  for (const cookie of answer.headers.getSetCookie()) {
    headers.append('Set-Cookie', cookie);
  }
  return new Response(answer.body, { status: answer.status, headers });
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as PATCH, proxy as DELETE };
