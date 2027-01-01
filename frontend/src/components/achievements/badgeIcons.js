// Рисунки внутри значков. Ключи — поле icon из backend/src/config/achievements.js.
// Поле рисунка 48 × 48, color — цвет круга под ним
export const BADGE_ICONS = {
  // раскрытая книга
  book: {
    color: '#1668e3',
    picture: (
      <>
        <path d="M24 14c-5-4-11-5-17-4v25c6-1 12 0 17 4z" fill="#fff" />
        <path d="M24 14c5-4 11-5 17-4v25c-6-1-12 0-17 4z" fill="#cfe1ff" />
        <path d="M12 17q4 0 7 2M12 24q4 0 7 2M36 17q-4 0-7 2M36 24q-4 0-7 2" stroke="#1668e3" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  // шапочка выпускника
  cap: {
    color: '#7a4fe0',
    picture: (
      <>
        <path d="M13 22v11q11 8 22 0V22z" fill="#d9c8ff" />
        <path d="M24 9l21 10-21 10L3 19z" fill="#fff" />
        <path d="M40 21v12" stroke="#ffc83d" strokeWidth="3" strokeLinecap="round" />
        <circle cx="40" cy="36" r="3.500" fill="#ffc83d" />
      </>
    ),
  },
  // огонёк серии
  flame: {
    color: '#7c2d12',
    picture: (
      <>
        <path d="M26 4c2 8 13 13 13 25a15 15 0 01-30 0c0-7 4-10 6-16 3 2 4.500 4 5 8 4-4 6-9 6-17z" fill="#ff7a1a" />
        <path d="M25 22c1 5 7 6 7 12a8 8 0 01-16 0c0-4 2-6 3-8 2 1 3 2 3 3 1.500-2 3-4 3-7z" fill="#ffc83d" />
      </>
    ),
  },
  // мишень со звездой: ни одной ошибки
  target: {
    color: '#c22f4e',
    picture: (
      <>
        <circle cx="24" cy="24" r="18" fill="#fff" />
        <circle cx="24" cy="24" r="12.500" fill="#ff8297" />
        <path d="M24 13l3.300 6.800 7.400 1-5.400 5.200 1.300 7.400-6.600-3.500-6.600 3.500 1.300-7.400-5.400-5.200 7.400-1z" fill="#ffc83d" stroke="#fff" strokeWidth="1.500" strokeLinejoin="round" />
      </>
    ),
  },
  // карточки со словами
  cards: {
    color: '#0f8a7b',
    picture: (
      <>
        <rect x="19" y="8" width="21" height="28" rx="4" fill="#9fe8dd" transform="rotate(12 29 22)" />
        <rect x="8" y="10" width="21" height="28" rx="4" fill="#fff" />
        <path d="M13 31l5.500-14L24 31M15 27h7" stroke="#0f8a7b" strokeWidth="2.800" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  // калькулятор
  calc: {
    color: '#16294d',
    picture: (
      <>
        <rect x="10" y="5" width="28" height="38" rx="6" fill="#1fc7b4" />
        <rect x="15" y="10" width="18" height="9" rx="2.500" fill="#fff" />
        <path d="M15 27h6M18 24v6M27 27h6M15.500 34.500l5 5M20.500 34.500l-5 5M27 35h6M27 39h6" stroke="#fff" strokeWidth="2.400" strokeLinecap="round" />
      </>
    ),
  },
  // список дел с галочками
  list: {
    color: '#c2571b',
    picture: (
      <>
        <rect x="9" y="7" width="30" height="35" rx="5" fill="#fff" />
        <rect x="17" y="3" width="14" height="8" rx="3" fill="#ffc83d" />
        <path d="M14 19l3 3 5-6M14 31l3 3 5-6" stroke="#1c9a57" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M27 20h7M27 32h7" stroke="#e8a27c" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  // проверенная контрольная
  paper: {
    color: '#1c7a44',
    picture: (
      <>
        <path d="M10 5h20l8 8v30H10z" fill="#fff" />
        <path d="M30 5v8h8z" fill="#9bdcb5" />
        <path d="M16 18h12M16 25h8" stroke="#9bdcb5" strokeWidth="3" strokeLinecap="round" />
        <path d="M17 33l5 5 11-13" stroke="#e0412b" strokeWidth="3.600" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  // пешка: первая победа
  pawn: {
    color: '#6a3fd0',
    picture: (
      <>
        <path d="M11 42c0-5 4-7 7-8 3-3 3-7 3-10h6c0 3 0 7 3 10 3 1 7 3 7 8z" fill="#d9c8ff" />
        <rect x="16" y="21" width="16" height="5" rx="2.500" fill="#ffc83d" />
        <circle cx="24" cy="14" r="8" fill="#fff" />
      </>
    ),
  },
  // корона: побеждён самый сильный соперник
  crown: {
    color: '#8a1f4b',
    picture: (
      <>
        <path d="M9 36L5 15l11 8 8-14 8 14 11-8-4 21z" fill="#ffc83d" />
        <rect x="9" y="35" width="30" height="6" rx="2.500" fill="#fff" />
        <circle cx="5" cy="14" r="3" fill="#fff" />
        <circle cx="24" cy="8" r="3" fill="#fff" />
        <circle cx="43" cy="14" r="3" fill="#fff" />
      </>
    ),
  },
  // конь: шахматный рейтинг
  knight: {
    color: '#0b5f6b',
    picture: (
      <>
        <path d="M14 37c0-9 9-10 8-17-3 5-6 5-10 7-4 3-8 1-7-4 4-4 5-10 11-13l1-7 7 5c13 2 17 15 12 29z" fill="#fff" />
        <circle cx="17" cy="17" r="2" fill="#0b5f6b" />
        <rect x="10" y="36" width="28" height="6" rx="2.500" fill="#ffc83d" />
      </>
    ),
  },
  // компас: разные разделы
  compass: {
    color: '#0d6f9c',
    picture: (
      <>
        <circle cx="24" cy="24" r="18" fill="#fff" />
        <path d="M24 9v3M24 36v3M9 24h3M36 24h3" stroke="#7db6d1" strokeWidth="2.600" strokeLinecap="round" />
        <path d="M33 15l-5 13-8-8z" fill="#ff5f4a" />
        <path d="M15 33l5-13 8 8z" fill="#2ba7df" />
        <circle cx="24" cy="24" r="2.500" fill="#16294d" />
      </>
    ),
  },
  // два облачка: разговор на другом языке
  speech: {
    color: '#a8327f',
    picture: (
      <>
        <path d="M21 17h18a5 5 0 015 5v10a5 5 0 01-5 5v6l-7-6H21a5 5 0 01-5-5V22a5 5 0 015-5z" fill="#ffc83d" />
        <path d="M9 6h20a5 5 0 015 5v10a5 5 0 01-5 5H17l-7 6v-6a6 6 0 01-6-5V11a5 5 0 015-5z" fill="#fff" />
        <path d="M11 13h16M11 19h10" stroke="#a8327f" strokeWidth="2.800" strokeLinecap="round" />
      </>
    ),
  },
};
