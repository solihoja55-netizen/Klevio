import mongoose from 'mongoose';
import { AppError } from '../utils/AppError.js';

// Пока базы нет, отвечаем сразу, а не держим запрос в ожидании
export function requireDatabase(req, res, next) {
  if (mongoose.connection.readyState !== mongoose.ConnectionStates.connected) {
    throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Сервис временно недоступен, попробуйте позже');
  }
  next();
}
