const HEROES = {
  languages: 'book',
  school: 'flask',
  science: 'atom',
  math: 'calc',
  chess: 'queen',
  it: 'robot',
  thinking: 'bulb',
  world: 'globe',
  business: 'pig',
  design: 'paint',
};

// Герой раздела. Если админ создаст новый раздел, его встретит Клёви
export function getCategoryHero(slug) {
  return HEROES[slug] ?? 'book';
}
