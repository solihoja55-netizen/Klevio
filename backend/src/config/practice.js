// Настройки тренажёра «Ещё задачи». Суммы и лимиты меняйте здесь: остальной код берёт их отсюда

// За сколько верных задач дают награду. Эти же задачи засчитывают день в серию
export const PRACTICE_PACK = 5;

// Алмазы за каждую такую пачку и сколько пачек в день их приносят
export const PRACTICE_REWARD = 3;
export const PRACTICE_REWARDS_PER_DAY = 3;

// После скольких верных ответов подряд задачи становятся труднее
export const PRACTICE_LEVEL_UP = 3;

// Темы задач для уроков: курс → урок → темы из utils/practice.
// Это значения по умолчанию. Админ может выбрать другие темы в редакторе урока, вкладка «Задачи»:
// тогда они хранятся в самом уроке (поле practice), а этот список для него не действует
const FRACTIONS = ['fractionReduce', 'fractionAdd', 'fractionMultiply'];
const PERCENTS = ['percent', 'percentChange'];
const LINEAR = ['linearSimple', 'linearHard'];
const QUADRATIC = ['quadraticSimple', 'quadraticFull', 'vieta'];
const POWERS = ['powerCompute', 'powerRules', 'powerNegative'];
const PROGRESSIONS = ['arithmeticProgression', 'arithmeticSum', 'geometricProgression'];
const AREAS = ['areaRectangle', 'areaTriangle', 'areaTrapezoid'];
const ANGLES = ['anglesPair', 'anglesTriangle', 'anglesPolygon'];
const CIRCUITS = ['ohm', 'seriesCircuit', 'parallelCircuit'];

const LESSONS = {
  Арифметика: {
    'Равные дроби и сокращение': ['fractionReduce'],
    'Неправильные дроби и смешанные числа': ['fractionReduce'],
    'Сложение и вычитание дробей': ['fractionAdd'],
    'Умножение дробей': ['fractionMultiply'],
    'Деление дробей': ['fractionMultiply'],
    'Что такое процент': ['percent'],
    'Процент от числа и число по проценту': ['percent'],
    'Скидки, повышения и проценты подряд': ['percentChange'],
    'Отношения и пропорции': ['proportions'],
    'Задачи на скорость, время и расстояние': ['speed'],
    'Задачи на работу, цену и смеси': ['proportions', 'percentChange'],
    'Итоговый тест: вся арифметика': [...FRACTIONS, ...PERCENTS, 'proportions'],
  },
  Алгебра: {
    'Что такое уравнение': ['linearSimple'],
    'Уравнения с x с двух сторон': ['linearSimple', 'linearHard'],
    'Уравнения со скобками и дробями': ['linearHard'],
    'Задачи на уравнения': LINEAR,
    'Степень числа': ['powerCompute'],
    'Свойства степеней': ['powerCompute', 'powerRules'],
    'Нулевая и отрицательная степень': ['powerRules', 'powerNegative'],
    'Контрольная 1: выражения и уравнения': [...LINEAR, ...POWERS],
    'Системы уравнений: что это и график': ['systems'],
    'Системы: способ подстановки': ['systems'],
    'Системы: способ сложения': ['systems'],
    'Задачи на системы': ['systems'],
    'Квадратные уравнения без одного члена': ['quadraticSimple'],
    'Дискриминант': ['quadraticFull'],
    'Теорема Виета': ['quadraticFull', 'vieta'],
    'Задачи на квадратные уравнения': QUADRATIC,
    'Арифметическая прогрессия': ['arithmeticProgression'],
    'Сумма арифметической прогрессии': ['arithmeticProgression', 'arithmeticSum'],
    'Геометрическая прогрессия': ['geometricProgression'],
    'Контрольная 3: квадраты, неравенства, прогрессии': [...QUADRATIC, ...PROGRESSIONS],
    'Итоговый тест: вся алгебра': [...LINEAR, ...QUADRATIC, 'systems', ...POWERS, ...PROGRESSIONS],
  },
  Геометрия: {
    'Смежные и вертикальные углы': ['anglesPair'],
    'Равнобедренный треугольник': ['anglesTriangle'],
    'Сумма углов треугольника': ['anglesTriangle'],
    'Прямоугольный треугольник': ['anglesTriangle'],
    'Контрольная 1: углы и треугольники': ['anglesPair', 'anglesTriangle'],
    'Многоугольники и их углы': ['anglesPolygon'],
    'Площадь: что это и прямоугольник': ['areaRectangle'],
    'Площадь параллелограмма и треугольника': ['areaTriangle'],
    'Площадь трапеции и ромба': ['areaTrapezoid'],
    'Теорема Пифагора': ['pythagoras'],
    'Пифагор в задачах': ['pythagoras'],
    'Контрольная 2: четырёхугольники, площади, подобие': [...AREAS, 'pythagoras'],
    'Длина окружности и дуги': ['circle'],
    'Площадь круга и его частей': ['circle'],
    'Правильные многоугольники': ['anglesPolygon'],
    'Итоговый тест: вся геометрия': [...ANGLES, ...AREAS, 'circle', 'pythagoras'],
  },
  'Физика: основы': {
    'Движение и скорость': ['speed'],
    'Сила и ускорение': ['force'],
    'Трение': ['friction'],
    'Гравитация и вес': ['weight'],
    'Давление': ['pressureSolid', 'pressureLiquid'],
    'Работа и энергия': ['work', 'energy'],
    'Электричество': ['ohm'],
    'Контрольная: физика': ['speed', 'force', 'weight', 'work', 'pressureSolid', 'ohm'],
    'Итоговый тест: физика': ['speed', 'force', 'weight', 'work', 'energy', 'pressureSolid', 'pressureLiquid', 'ohm'],
  },
  Механика: {
    'Равномерное движение и графики': ['speed'],
    'Средняя скорость': ['averageSpeed'],
    'Ускорение': ['acceleration'],
    'Контрольная: кинематика': ['speed', 'averageSpeed', 'acceleration'],
    'Второй закон Ньютона: задачи': ['force', 'weight'],
    'Сила упругости и закон Гука': ['hooke'],
    'Контрольная: динамика': ['force', 'weight', 'hooke', 'friction'],
    'Работа и мощность': ['work', 'power'],
    'Кинетическая и потенциальная энергия': ['energy'],
    'Итоговый тест: механика': ['speed', 'averageSpeed', 'acceleration', 'force', 'hooke', 'work', 'power', 'energy'],
  },
  'Электричество и магнетизм': {
    'Закон Ома и сопротивление': ['ohm'],
    'Последовательное соединение': ['seriesCircuit'],
    'Параллельное соединение': ['parallelCircuit'],
    'Контрольная: электрические цепи': CIRCUITS,
    'Работа и мощность тока': ['electricPower'],
    'Закон Джоуля — Ленца': ['electricPower'],
    'Итоговый тест: электричество и магнетизм': [...CIRCUITS, 'electricPower'],
  },
};

// Какие задачи предлагать в уроке. Пустой список — кнопки «Ещё задачи» нет
export function getPracticeTopics(lesson, course) {
  return lesson.practice ?? LESSONS[course.title]?.[lesson.title] ?? [];
}

export { LESSONS as PRACTICE_LESSONS };
