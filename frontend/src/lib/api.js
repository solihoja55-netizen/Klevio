import ru from '@/locales/ru.json';
import { ApiError, send } from './send';
import { getAccessToken, getSessionUserId, refreshSession } from './session';

// ownerId: запрос можно отправить только от имени этого ученика.
// Пока запрос ждал, в соседней вкладке мог войти другой человек
async function getTokenOf(ownerId) {
  const token = await getAccessToken();
  if (ownerId && getSessionUserId() !== ownerId) {
    throw new ApiError(401, { message: ru.error.otherUser });
  }
  return token;
}

// Запрос к API от имени ученика. Гость отправит его без токена.
// Пример: const { data } = await api('GET', '/courses')
export async function api(method, path, body, { ownerId } = {}) {
  const token = await getTokenOf(ownerId);

  try {
    return await send(method, path, { body, token });
  } catch (error) {
    if (error.status !== 401 || !token) {
      throw error;
    }
    // Токен не подошёл раньше срока. Получаем новый
    await refreshSession();
    if (method === 'POST') {
      error.message = ru.error.tryAgain; // POST сами не повторяем
      throw error;
    }
    return send(method, path, { body, token: await getTokenOf(ownerId) });
  }
}
