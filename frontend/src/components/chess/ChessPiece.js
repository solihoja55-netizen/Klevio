// Шахматные фигуры. Рисунки свои, поле 48 × 48.
// Цвет заливки и контура задаёт CSS: fill и stroke у <svg>, у мелких деталей — var(--detail)
const BASE = 'M12 42c0-4 3-6 6-6h12c3 0 6 2 6 6z';

const SHAPES = {
  p: (
    <>
      <path d={BASE} />
      <path d="M18 36c2-4 3-7 3-11h6c0 4 1 7 3 11z" />
      <path d="M16 25h16v-3H16z" />
      <circle cx="24" cy="15" r="7" />
    </>
  ),
  r: (
    <>
      <path d={BASE} />
      <path d="M16 36l2-15h12l2 15z" />
      <path d="M12 8h6v4h3V8h6v4h3V8h6v10l-5 4H17l-5-4z" />
    </>
  ),
  n: (
    <>
      <path d={BASE} />
      <path d="M16 36c0-7 7-9 7-15-3 4-6 4-9 6-3 3-7 1-7-3 3-4 4-9 9-12l1-6 6 4c11 2 15 13 11 26z" />
      <circle cx="18" cy="17" r="1.800" className="detail" />
    </>
  ),
  b: (
    <>
      <path d={BASE} />
      <path d="M24 9c7 5 10 10 10 15 0 5-3 8-6 9v3h-8v-3c-3-1-6-4-6-9 0-5 3-10 10-15z" />
      <circle cx="24" cy="7" r="3" />
      <path d="M24 17v10M19 22h10" className="line" />
    </>
  ),
  q: (
    <>
      <path d={BASE} />
      <path d="M14 36L8 15l8 7 2-13 6 11 6-11 2 13 8-7-6 21z" />
      <circle cx="8" cy="13" r="2.600" />
      <circle cx="18" cy="8" r="2.600" />
      <circle cx="30" cy="8" r="2.600" />
      <circle cx="40" cy="13" r="2.600" />
      <path d="M16 31h16" className="line" />
    </>
  ),
  k: (
    <>
      <path d={BASE} />
      <path d="M22 3h4v4h4v4h-4v5h-4v-5h-4V7h4z" />
      <path d="M15 36c-1-4-6-7-6-13 0-8 10-10 15-5 5-5 15-3 15 5 0 6-5 9-6 13z" />
      <path d="M24 21v9M17 31h14" className="line" />
    </>
  ),
};

// kind: k, q, r, b, n или p. Название для программы чтения экрана даёт тот, кто ставит фигуру
export function ChessPiece({ kind, className }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      strokeWidth="2.200"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {SHAPES[kind]}
    </svg>
  );
}
