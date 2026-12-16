import { requireAuth } from './requireAuth.js';

// Гостя пропускает без req.user. Но если токен прислали, он должен быть верным
export async function optionalAuth(req, res, next) {
  if (!req.get('Authorization')) {
    return next();
  }
  return requireAuth(req, res, next);
}
