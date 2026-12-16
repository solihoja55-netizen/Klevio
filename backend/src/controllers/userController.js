// req.user уже загрузил middleware requireAuth
export function getMe(req, res) {
  res.json({ data: req.user });
}
