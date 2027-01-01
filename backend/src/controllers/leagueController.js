import * as leagueService from '../services/leagueService.js';

export async function getMine(req, res) {
  res.json({ data: await leagueService.getLeague(req.user) });
}
