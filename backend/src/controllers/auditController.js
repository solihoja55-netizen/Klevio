import * as auditService from '../services/auditService.js';

export async function list(req, res) {
  const { logs, meta } = await auditService.listAuditLogs(req.validQuery);
  res.json({ data: logs, meta });
}
