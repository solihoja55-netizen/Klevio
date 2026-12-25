import { useEffect, useRef } from 'react';
import { useLocale } from '@/context/LocaleContext';
import { Block } from '../visual/Block';
import { credit, mountDayLength, mountGlobe, mountMapQuiz, mountPlanetGame, mountPlanets, mountStorm, mountTour, photoUrl } from './engine';
import PHOTOS from './photos.json';
import styles from './WorldBlocks.module.css';

// Страны для опыта с долготой дня: [название, широта, код флага]
let countriesPromise = null;
const loadCountries = () => {
  countriesPromise ??= fetch('/world/countries.json').then((r) => r.json());
  return countriesPromise;
};

// Монтирует живой блок из engine.js и убирает его, когда урок сменился
function useMount(mount, deps) {
  const ref = useRef(null);
  useEffect(() => {
    let cleanup = null, alive = true;
    Promise.resolve(mount(ref.current)).then((fn) => {
      if (alive) cleanup = fn;
      else fn?.();
    });
    return () => { alive = false; cleanup?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

const MODES = {
  tour: (el, w, t) => mountTour(el, w, t),
  globe: (el, w, t) => mountGlobe(el, w, t).destroy,
  planets: (el, w, t) => mountPlanets(el, w, t),
  storm: (el, w, t) => mountStorm(el, w, t),
  daylength: (el, w, t) => loadCountries().then((c) => mountDayLength(el, w, t, c)),
};

// Главный живой блок урока: путешествие, глобус, планетарий или опыт
export function WorldInteractive({ number, world, lessonId }) {
  const { ui } = useLocale();
  const t = ui.lesson.world;
  const ref = useMount((el) => MODES[world.mode]?.(el, world, t), [lessonId, world.mode]);
  return (
    <Block number={number} title={world.title}>
      <div ref={ref} className={styles.world} />
    </Block>
  );
}

// Игра «расставь планеты» в уроках о Солнечной системе
export function WorldPlanetGame({ number, world, lessonId }) {
  const { ui } = useLocale();
  const t = ui.lesson.world;
  const ref = useMount((el) => mountPlanetGame(el, world, t), [lessonId]);
  return (
    <Block number={number} title={t.gameTitle}>
      <div ref={ref} className={styles.world} />
    </Block>
  );
}

// Проверка на глобусе: нажать на страну по названию
export function WorldMapQuiz({ number, world, lessonId }) {
  const { ui } = useLocale();
  const t = ui.lesson.world;
  const ref = useMount((el) => mountMapQuiz(el, world, t), [lessonId]);
  return (
    <Block number={number} title={t.mapQuizTitle}>
      <div ref={ref} className={styles.world} />
    </Block>
  );
}

// Обложка-фото над объяснением, как в журнале
export function WorldHero({ hero }) {
  const { ui } = useLocale();
  if (!hero?.photo) return null;
  return (
    <div className={styles.hero}>
      <img src={photoUrl(hero.photo)} alt="" style={{ objectPosition: hero.position || '50% 50%' }} />
      <div className={styles.heroText}>
        {hero.kicker && <small>{hero.kicker}</small>}
        <strong>{hero.title}</strong>
        <span className={styles.credit} dangerouslySetInnerHTML={{ __html: `${ui.lesson.world.photo}: ${credit(hero.photo)}` }} />
      </div>
    </div>
  );
}

// «Удивительный факт», «Знаете ли вы?» — жёлтые вставки после объяснения
export function WorldFacts({ facts }) {
  if (!facts?.length) return null;
  return (
    <div className={styles.facts}>
      {facts.map((f, i) => (
        <aside key={i} className={styles.fact}>
          <b>{f.title}</b>
          <p>{f.text}</p>
        </aside>
      ))}
    </div>
  );
}

// Все фото урока: обложка, остановки и карточки «Выучи». Авторов нужно указывать
export function photoKeys(lesson) {
  const w = lesson.visual?.world || {};
  const keys = [w.hero?.photo, ...(w.places || []).map((p) => p.photo), ...lesson.words.map((x) => x.picture?.startsWith('img:') && x.picture.slice(4))];
  if (w.mode === 'planets') keys.push('mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune');
  return [...new Set(keys.filter((k) => k && PHOTOS[k]))];
}

export function PhotoCredits({ number, keys }) {
  const { ui } = useLocale();
  const t = ui.lesson.world;
  return (
    <Block number={number} title={t.credits}>
      <ul className={styles.credits}>
        {keys.map((k) => (
          <li key={k}>
            <b>{PHOTOS[k].title}</b> — <span dangerouslySetInnerHTML={{ __html: credit(k) }} />
          </li>
        ))}
      </ul>
      <p className={styles.creditsNote}>{t.creditsNote}</p>
    </Block>
  );
}
