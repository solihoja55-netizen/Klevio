// Щит с камнем в цвете лиги. Цвет приходит с сервера, грани — светлые и тёмные полупрозрачные слои.
// Только картинка: название лиги пишет тот, кто её ставит
export function LeagueIcon({ color, className }) {
  return (
    <svg viewBox="0 0 48 54" className={className} aria-hidden="true">
      <path
        d="M24 3l19 6v17c0 13-8 20-19 25C13 46 5 39 5 26V9z"
        fill={color}
        stroke="#16294d"
        strokeOpacity=".350"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M24 3l19 6v17c0 13-8 20-19 25z" fill="#16294d" opacity=".180" />
      <path d="M9 12l15-5" stroke="#fff" strokeOpacity=".700" strokeWidth="3" strokeLinecap="round" />
      <path d="M16 17h16l6 8-14 16L10 25z" fill="#fff" />
      <path d="M10 25h28L24 41z" fill={color} opacity=".450" />
      <path d="M16 17l3 8 5 16 5-16 3-8M10 25h28" fill="none" stroke={color} strokeWidth="1.800" strokeLinejoin="round" />
    </svg>
  );
}
