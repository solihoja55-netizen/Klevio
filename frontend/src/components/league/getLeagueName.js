// Новую лигу добавили в настройки сервера, а в словарь ещё нет: показываем название из настроек
export function getLeagueName(league, ui) {
  return ui.league.names[league.key] ?? league.name;
}
