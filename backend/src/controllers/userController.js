import { audited } from '../services/auditService.js';
import { listTransactions } from '../services/diamondService.js';
import { EQUIPPED_ITEMS, updateEquipment } from '../services/equipmentService.js';
import * as userService from '../services/userService.js';

// req.user уже загрузил middleware requireAuth
export async function getMe(req, res) {
  res.json({ data: await req.user.populate(EQUIPPED_ITEMS) });
}

export async function updateMe(req, res) {
  res.json({ data: await userService.updateProfile(req.user, req.body) });
}

export async function setEquipment(req, res) {
  res.json({ data: await updateEquipment(req.user._id, req.body) });
}

export async function listMyDiamonds(req, res) {
  const { transactions, meta } = await listTransactions(
    req.user._id,
    req.validQuery,
    req.locale,
  );
  res.json({ data: transactions, meta });
}


export async function updateRole(req, res) {
  const { oldRole, ...user } = await audited(
    {
      admin: req.user,
      action: 'user.role',
      body: req.body,
      describe: (result) => `${result.oldRole} → ${result.role}`,
    },
    () => userService.changeRole(req.params.id, req.body.role),
  );
  res.json({ data: user });
}
