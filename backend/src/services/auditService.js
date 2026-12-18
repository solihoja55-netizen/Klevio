import { AuditLog } from '../models/AuditLog.js';
import { runInTransaction } from '../utils/runInTransaction.js';

// Выполняет действие админа и записывает его в журнал в одной транзакции:
// не сохранится запись — отменится и само действие.
// work(session) возвращает изменённый объект, describe — необязательное пояснение к нему
export async function audited({ admin, action, body = {}, describe }, work) {
  return runInTransaction(async (session) => {
    const result = await work(session);

    await AuditLog.create({
      adminId: admin._id,
      action,
      target: {
        type: action.split('.')[0],
        id: result._id,
        name: result.title ?? result.name ?? '',
      },
      fields: Object.keys(body),
      details: describe?.(result) ?? '',
    });

    return result;
  });
}

// Новые записи первыми
export async function listAuditLogs({ page, limit }) {
  const [logs, total] = await Promise.all([
    AuditLog.find()
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('adminId', 'name email role'),
    AuditLog.countDocuments(),
  ]);

  return { logs, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
}
