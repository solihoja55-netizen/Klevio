import { audited } from '../services/auditService.js';
import * as shopService from '../services/shopService.js';

export async function list(req, res) {
  const { items, meta } = await shopService.listActiveItems(req.validQuery);
  res.json({ data: items, meta });
}

export async function buy(req, res) {
  res.status(201).json({ data: await shopService.buyItem(req.user._id, req.params.id) });
}

export async function listMyPurchases(req, res) {
  const purchases = await shopService.listPurchases(req.user._id);
  res.json({ data: purchases, meta: { total: purchases.length } });
}

// Для админа
export async function listRecentPurchases(req, res) {
  res.json({ data: await shopService.listRecentPurchases() });
}

export async function adminList(req, res) {
  const { items, meta } = await shopService.listAllItems(req.validQuery);
  res.json({ data: items, meta });
}

export async function adminGetOne(req, res) {
  res.json({ data: await shopService.getItem(req.params.id) });
}

export async function create(req, res) {
  const item = await audited({ admin: req.user, action: 'shopItem.create', body: req.body }, () =>
    shopService.createItem(req.body),
  );
  res.status(201).json({ data: item });
}

export async function update(req, res) {
  const item = await audited({ admin: req.user, action: 'shopItem.update', body: req.body }, () =>
    shopService.updateItem(req.params.id, req.body),
  );
  res.json({ data: item });
}

export async function remove(req, res) {
  await audited({ admin: req.user, action: 'shopItem.delete' }, () =>
    shopService.deleteItem(req.params.id),
  );
  res.status(204).end();
}
