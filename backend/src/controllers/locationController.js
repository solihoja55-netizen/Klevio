import { LOCATIONS } from '../utils/locations.js';

export function list(req, res) {
  res.json({ data: LOCATIONS, meta: { total: LOCATIONS.length } });
}
