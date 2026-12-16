import { getUserByAccessToken } from '../services/authService.js';
import { AppError } from '../utils/AppError.js';

// Ждёт заголовок: Authorization: Bearer <токен>
export async function requireAuth(req, res, next) {
  const [scheme, token] = (req.get('Authorization') ?? '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new AppError(401, 'UNAUTHORIZED', 'Войдите в аккаунт');
  }

  // Берём пользователя из базы, чтобы смена роли действовала сразу
  req.user = await getUserByAccessToken(token);
  next();
}
