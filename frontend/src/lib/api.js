import ru from '@/locales/ru.json';
import { send } from './send';
import { getAccessToken, refreshSession } from './session';

// Запрос к API от имени ученика. Гость отправит его без токена.
// Пример: const { data } = await api('GET', '/courses')
export async function api(method, path, body) {
  const token = await getAccessToken();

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
    return send(method, path, { body, token: await getAccessToken() });
  }
}
