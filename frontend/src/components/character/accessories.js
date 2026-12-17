// Куда надевать вещь: [x, y, размер] для каждого героя
export const ANCHORS = {
  hat: {
    book: [46, 12, 1],
    calc: [50, 10, 1],
    queen: [50, 34, 1],
    robot: [50, 22, 1],
    flask: [50, 6, 0.72],
    atom: [50, 24, 0.9],
    bulb: [50, 8, 0.95],
    globe: [50, 20, 0.95],
    pig: [50, 32, 1],
    paint: [50, 16, 1],
  },
  // При размере 0.9 линзы стоят точно по центру глаз. У книги и копилки глаза шире
  eyes: {
    book: [51.5, 52, 1.05],
    calc: [50, 36, 0.9],
    queen: [50, 54, 0.9],
    robot: [50, 45, 0.9],
    flask: [50, 80, 0.9],
    atom: [50, 54, 0.9],
    bulb: [50, 46, 0.9],
    globe: [50, 54, 0.9],
    pig: [50, 57, 1.05],
    paint: [46, 57, 0.9],
  },
  neck: {
    book: [48, 97, 1],
    calc: [50, 70, 0.8],
    queen: [50, 92, 0.9],
    robot: [50, 80, 0.9],
    flask: [50, 42, 0.75],
    atom: [50, 90, 0.9],
    bulb: [50, 90, 0.9],
    globe: [50, 98, 0.9],
    pig: [50, 104, 0.85],
    paint: [40, 100, 0.8],
  },
  // Исключение: у колбы узкое горлышко, поэтому наушники надеваем на уровне глаз
  'hat-phones': {
    flask: [50, 46, 0.9],
  },
};

// Вещи из магазина. Ключ — код оформления товара (поле image).
// Точка (0, 0) в рисунке — место крепления: низ шапки, переносица, узел на шее
export const ACCESSORIES = {
  // Кепка
  'hat-cap': (
    <>
      <path d="M-30 4Q-30-28 0-28T30 4z" fill="#e8452c" />
      <path d="M-32 2h62q24 0 26 9-20 2-44 1h-44z" fill="#b5301b" />
      <circle cy="-29" r="4" fill="#b5301b" />
      <path d="M-12-25q-6 14-4 28" stroke="#ff8a75" strokeWidth="3" fill="none" />
    </>
  ),
  // Колпак
  'hat-party': (
    <>
      <path d="M-24 6L2-46 26 6z" fill="#9a6cf5" />
      <path d="M-17-8L18-13M-9-24l17-3" stroke="#ffc83d" strokeWidth="6" />
      <circle cx="2" cy="-46" r="7" fill="#ff7a59" />
    </>
  ),
  // Цилиндр
  'hat-top': (
    <>
      <path d="M-24 2v-42q24-7 48 0V2z" fill="#2b3550" />
      <path d="M-24-12h48V0h-48z" fill="#e8452c" />
      <rect x="-40" y="-2" width="80" height="10" rx="5" fill="#2b3550" />
    </>
  ),
  // Шапка выпускника
  'hat-grad': (
    <>
      <path d="M-22-10h44V8q-22 8-44 0z" fill="#16294d" />
      <path d="M0-32l46 18L0 4l-46-18z" fill="#2c4a86" />
      <path d="M0-14l32 5v20" stroke="#ffc83d" strokeWidth="4" fill="none" />
      <circle cx="32" cy="13" r="5" fill="#ffc83d" />
    </>
  ),
  // Корона
  'hat-crown': (
    <>
      <path d="M-32 6l-6-38 20 16L0-42l18 26 20-16-6 38z" fill="#ffc83d" stroke="#e39a12" strokeWidth="3" strokeLinejoin="round" />
      <circle cy="-10" r="5" fill="#e8452c" />
      <circle cx="-18" cy="-6" r="4" fill="#2ba7df" />
      <circle cx="18" cy="-6" r="4" fill="#2ba7df" />
    </>
  ),
  // Наушники
  'hat-phones': (
    <>
      <path d="M-46 34Q-50-22 0-22T46 34" fill="none" stroke="#5b6c8f" strokeWidth="8" />
      <rect x="-56" y="22" width="18" height="32" rx="9" fill="#ff5f8f" />
      <rect x="38" y="22" width="18" height="32" rx="9" fill="#ff5f8f" />
    </>
  ),
  // Тёмные очки
  'eyes-sun': (
    <>
      <path d="M-34-9h68" stroke="#16294d" strokeWidth="6" />
      <path d="M-32-10h29v10q-2 13-15 13T-32 0zM3-10h29V0q-1 13-14 13T3 0z" fill="#16294d" stroke="#5b6c8f" strokeWidth="2" />
      <path d="M-26-4l8 8M9-4l8 8" stroke="#7fa6e8" strokeWidth="3" />
    </>
  ),
  // Круглые очки
  'eyes-round': (
    <>
      <circle cx="-14.5" r="15" fill="#ffffff22" stroke="#e8452c" strokeWidth="5" />
      <circle cx="14.5" r="15" fill="#ffffff22" stroke="#e8452c" strokeWidth="5" />
    </>
  ),
  // Бабочка
  'neck-bow': (
    <>
      <path d="M0 0l-24-13v26zM0 0l24-13v26z" fill="#e8452c" />
      <circle r="7" fill="#b5301b" />
    </>
  ),
  // Медаль
  'neck-medal': (
    <>
      <path d="M-16-14L0 8l16-22" fill="none" stroke="#e8452c" strokeWidth="7" />
      <circle cy="13" r="12" fill="#ffc83d" stroke="#e39a12" strokeWidth="3" />
      <path d="M0 6l2.500 5 5 .6-4 3.600 1 5-4.500-2.600-4.500 2.600 1-5-4-3.600 5-.6z" fill="#e39a12" />
    </>
  ),
};
