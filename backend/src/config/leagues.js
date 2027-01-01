// Настройки недельных лиг. Меняйте здесь: сервер и сайт берут их отсюда

// Лиги от низшей к высшей. key хранится в базе, не меняйте его. Новый ученик начинает с первой.
// name — для скрипта, на сайте названия берутся из словарей (раздел league → names)
export const LEAGUES = [
  { key: 'bronze', name: 'Бронза', color: '#c77f43' },
  { key: 'silver', name: 'Серебро', color: '#8fa2bd' },
  { key: 'gold', name: 'Золото', color: '#f0b323' },
  { key: 'sapphire', name: 'Сапфир', color: '#2f7cf0' },
  { key: 'ruby', name: 'Рубин', color: '#e0355a' },
  { key: 'emerald', name: 'Изумруд', color: '#17a673' },
  { key: 'diamond', name: 'Алмаз', color: '#35bfe6' },
];

// Неделя начинается в понедельник в 00:00 по этому поясу, одинаково для всех
export const LEAGUE_TIME_ZONE = 'Asia/Tashkent';

// Когда запустили лиги. Всё, что заработано раньше, в очки первой недели не входит
export const LEAGUE_STARTED_AT = '2027-01-01T11:00:00+05:00';

export const LEAGUE_GROUP_SIZE = 30;
// Доля группы в процентах, округляем вниз: из 30 человек 7 поднимутся и 6 опустятся, из 10 — 2 и 2
export const LEAGUE_UP_PERCENT = 25;
export const LEAGUE_DOWN_PERCENT = 20;

export const LEAGUE_REWARDS = [20, 15, 10]; // алмазы за 1, 2 и 3 место
export const LEAGUE_REWARD_MIN_SIZE = 5; // в группе меньше этого наград нет

// Что не входит в очки: правка админа — не заработок, а награда лиги дала бы фору на новой неделе
export const LEAGUE_IGNORED_REASONS = ['admin', 'league'];
