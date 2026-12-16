import { AppError } from '../utils/AppError.js';

// Чем больше число, тем больше прав
const ROLE_LEVEL = { user: 1, admin: 2, superAdmin: 3 };

// Ставится после requireAuth: router.use(requireAuth, requireRole('admin'))
// Пропускает указанную роль и все роли выше неё
export function requireRole(minRole) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Войдите в аккаунт'));
    }

    if (ROLE_LEVEL[req.user.role] >= ROLE_LEVEL[minRole]) {
      return next();
    }

    next(new AppError(403, 'FORBIDDEN', 'Недостаточно прав'));
  };
}
