import * as authService from '../services/authService.js';

// Express 5 сам передаёт ошибки из async-функций в errorHandler
export async function register(req, res) {
  const user = await authService.registerUser(req.body);
  res.status(201).json({ data: user });
}
