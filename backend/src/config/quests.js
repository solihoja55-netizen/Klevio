// Настройки заданий дня и квестов курса. Суммы меняйте здесь: остальной код берёт их отсюда.
// Задания, которые ученик уже получил сегодня, останутся с прежней наградой

// Алмазы за одно задание дня: чем сложнее, тем больше
export const QUEST_REWARDS = { easy: 2, medium: 3, hard: 5 };

// Дополнительно, когда выполнены все задания дня
export const ALL_QUESTS_BONUS = 3;

// За квест курса
export const COURSE_QUEST_REWARD = 3;

// Сколько тестов за последние 7 дней сдал ученик и какие задания он получит.
// Подходит последняя строка, до которой он дошёл
export const QUEST_LEVELS = [
  { fromTests: 0, difficulties: ['easy', 'easy', 'easy'], course: 'easy' },
  { fromTests: 4, difficulties: ['easy', 'medium', 'medium'], course: 'medium' },
  { fromTests: 12, difficulties: ['medium', 'medium', 'hard'], course: 'medium' },
];

// Столько прошлых дней задание не повторяем, если есть другие
export const NO_REPEAT_DAYS = 3;
