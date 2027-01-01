// Цветные значки меню из макета. Ключи такие же, как у пунктов меню
export const NAV_ICONS = {
  admin: (
    <>
      <path d="M16 3l11 4v8c0 7-4 11-11 14C9 26 5 22 5 15V7z" fill="#1668e3" />
      <path d="M16 3l11 4v8c0 7-4 11-11 14z" fill="#5b9bff" />
      <path
        d="M11 16l4 4 7-8"
        stroke="#fff"
        strokeWidth="2.600"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  learn: (
    <>
      <path d="M3 29V21h9v-7h8V7h9v22z" fill="#ffc83d" />
      <path d="M3 21h9v3H3zM12 14h8v3h-8zM20 7h9v3h-9z" fill="#fff0b8" />
      <path d="M3 26h26v3H3z" fill="#e39a12" />
    </>
  ),
  words: (
    <>
      <rect x="9" y="4" width="18" height="22" rx="4" fill="#9a6cf5" transform="rotate(9 18 15)" />
      <rect x="4" y="6" width="18" height="22" rx="4" fill="#d9c8ff" />
      <path
        d="M9 21l4-10 4 10M10.500 18h5"
        stroke="#5a2fc0"
        strokeWidth="2.400"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  tasks: (
    <>
      <circle cx="16" cy="16" r="13" fill="#ff7a59" />
      <circle cx="16" cy="16" r="8.500" fill="#fff" />
      <circle cx="16" cy="16" r="4.500" fill="#ff7a59" />
      <path d="M16 16L27 5" stroke="#16294d" strokeWidth="2.600" strokeLinecap="round" />
      <path d="M24 3l1 4 4 1-3 3-4-1-1-4z" fill="#ffc83d" />
    </>
  ),
  homework: (
    <>
      <rect x="5" y="4" width="20" height="25" rx="4" fill="#37c77f" />
      <path d="M10 11h10M10 16h10M10 21h5" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" />
      <path d="M18 26l9-11 3 2.500-9 11-4 1z" fill="#ffc83d" />
    </>
  ),
  chess: (
    <>
      <path d="M7 28h18v-4H7zM10 24h12l-2-11h-8z" fill="#9a6cf5" />
      <path d="M8 13L6 5l5 4 5-6 5 6 5-4-2 8z" fill="#b593ff" />
      <circle cx="6" cy="5" r="2" fill="#ffc83d" />
      <circle cx="16" cy="3.500" r="2" fill="#ffc83d" />
      <circle cx="26" cy="5" r="2" fill="#ffc83d" />
    </>
  ),
  achievements: (
    <>
      <path d="M9 18l-4 11 5-1.500 3.500 3.500L17 20zM23 18l4 11-5-1.500-3.500 3.500L15 20z" fill="#ff5f4a" />
      <circle cx="16" cy="12.500" r="10.500" fill="#ffc83d" />
      <circle cx="16" cy="12.500" r="7.500" fill="#e39a12" />
      <path d="M16 7l1.700 3.500 3.800.5-2.800 2.600.7 3.800-3.400-1.800-3.400 1.800.7-3.800-2.800-2.600 3.800-.5z" fill="#fff" />
    </>
  ),
  league: (
    <>
      <path d="M16 2l12 4v10c0 8-5 12-12 15C9 28 4 24 4 16V6z" fill="#35bfe6" />
      <path d="M16 2l12 4v10c0 8-5 12-12 15z" fill="#1f9cc4" />
      <path d="M11 10h10l4 5-9 10-9-10z" fill="#fff" />
      <path d="M7 15h18l-9 10z" fill="#bfeefb" />
    </>
  ),
  top: (
    <>
      <path d="M3 29V17h8v12z" fill="#cdd8ea" />
      <path d="M11 29V9h10v20z" fill="#ffc83d" />
      <path d="M21 29v-9h8v9z" fill="#f0a878" />
      <path
        d="M16 1.500l1.300 2.600 2.900.4-2.100 2 .5 2.900-2.600-1.400-2.600 1.400.5-2.900-2.100-2 2.900-.4z"
        fill="#e39a12"
      />
    </>
  ),
  shop: (
    <>
      <path d="M6 12h20l2 17H4z" fill="#2ba7df" />
      <path d="M11 15V9a5 5 0 0110 0v6" stroke="#16294d" strokeWidth="2.600" fill="none" strokeLinecap="round" />
      <path d="M12 20h8l2 2-6 5-6-5z" fill="#d6f4ff" />
    </>
  ),
  favorites: (
    <>
      <path d="M16 28C3 19 3 12 5 9c3-5 9-4 11 1 2-5 8-6 11-1 2 3 2 10-11 19z" fill="#ff5f7a" />
      <path d="M8 11q1-3 4-3" stroke="#ffc1cb" strokeWidth="2.400" fill="none" strokeLinecap="round" />
    </>
  ),
  notes: (
    <>
      <path d="M5 4h22v17l-7 7H5z" fill="#ffe08a" />
      <path d="M20 28v-7h7z" fill="#e0a92b" />
      <path d="M10 11h12M10 16h8" stroke="#8a6410" strokeWidth="2.400" strokeLinecap="round" />
    </>
  ),
  profile: (
    <>
      <circle cx="16" cy="16" r="13" fill="#1fc7b4" />
      <circle cx="16" cy="13" r="5" fill="#fff" />
      <path d="M7 25q2-7 9-7t9 7a13 13 0 01-18 0z" fill="#fff" />
    </>
  ),
};

export function NavIcon({ name, className }) {
  return (
    <svg viewBox="0 0 32 32" width="32" height="32" className={className} aria-hidden="true">
      {NAV_ICONS[name]}
    </svg>
  );
}
