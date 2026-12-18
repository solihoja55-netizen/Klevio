import * as adminUserService from '../services/adminUserService.js';
import { audited } from '../services/auditService.js';
import { describeBlockTerm } from '../utils/block.js';
import { isDuplicateKey } from '../utils/isDuplicateKey.js';

export async function list(req, res) {
  const { users, meta } = await adminUserService.listUsers(req.validQuery, req.user);
  res.json({ data: users, meta });
}

export async function getOne(req, res) {
  res.json({ data: await adminUserService.getUserCard(req.params.id, req.user) });
}

export async function listDiamonds(req, res) {
  const { transactions, meta } = await adminUserService.listUserDiamonds(
    req.params.id,
    req.validQuery,
    req.user,
  );
  res.json({ data: transactions, meta });
}

export async function block(req, res) {
  await audited(
    {
      admin: req.user,
      action: 'user.block',
      body: req.body,
      describe: (user) => `${describeBlockTerm(user.block)}: ${user.block.reason}`,
    },
    () => adminUserService.blockUser(req.params.id, req.body, req.user),
  );
  res.json({ data: await adminUserService.getUserCard(req.params.id, req.user) });
}

export async function unblock(req, res) {
  await audited({ admin: req.user, action: 'user.unblock' }, () =>
    adminUserService.unblockUser(req.params.id, req.user),
  );
  res.json({ data: await adminUserService.getUserCard(req.params.id, req.user) });
}

export async function adjustDiamonds(req, res) {
  const { amount, reason } = req.body;
  try {
    const { diamonds } = await audited(
      {
        admin: req.user,
        action: 'user.diamonds',
        body: { amount, reason },
        describe: () => `${amount > 0 ? '+' : ''}${amount}: ${reason}`,
      },
      (session) => adminUserService.adjustDiamonds(req.params.id, req.body, session),
    );
    res.json({ data: { diamonds } });
  } catch (error) {
    if (!isDuplicateKey(error, 'key')) {
      throw error;
    }
    const user = await adminUserService.findAdjustment(req.params.id, req.body);
    res.json({ data: { diamonds: user.diamonds } });
  }
}
