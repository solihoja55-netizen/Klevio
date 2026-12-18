// Значки из магазина. Рисунок в поле 32 × 32
const BADGES = {
  'badge-star': (
    <path
      d="M16 5.500l3.200 6.600 7.300 1-5.300 5.100 1.300 7.200-6.500-3.500-6.500 3.500 1.300-7.200-5.300-5.100 7.300-1z"
      fill="#ffc83d"
      stroke="#e39a12"
      strokeWidth="1.500"
      strokeLinejoin="round"
    />
  ),
  'badge-crown': (
    <path
      d="M7 23h18l2-12-6 4-5-8-5 8-6-4z"
      fill="#ffc83d"
      stroke="#e39a12"
      strokeWidth="1.500"
      strokeLinejoin="round"
    />
  ),
};

export const BADGE_CODES = Object.keys(BADGES);

// Незнакомый код ничего не рисует
export function Badge({ code, className }) {
  if (!BADGES[code]) {
    return null;
  }
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#16294d" stroke="#fff" strokeWidth="2" />
      {BADGES[code]}
    </svg>
  );
}
