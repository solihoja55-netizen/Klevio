// Цвет карточки героя из макета. На тёмных карточках руки и ноги светлее, иначе их не видно
function theme(background, color, limb = '#16294d') {
  return { background, color, '--limb': limb };
}

const NAVY = '#16294d';

// Передаётся в style: <div style={HERO_THEMES.book}>
export const HERO_THEMES = {
  book: theme('#1668e3', '#fff'),
  calc: theme('#ffd65c', NAVY),
  queen: theme('#b9f2e4', NAVY),
  robot: theme(NAVY, '#fff', '#8fb0ea'),
  flask: theme('#ffb8cc', NAVY),
  atom: theme('#0b5d6b', '#fff', '#9fe3ea'),
  bulb: theme('#ff9a4d', NAVY),
  globe: theme('#a8e4ff', NAVY),
  pig: theme('#c4ee9b', NAVY),
  paint: theme('#ff7f6b', NAVY),
};
