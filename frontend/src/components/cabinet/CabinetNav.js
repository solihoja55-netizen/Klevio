import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { useLocale } from '@/context/LocaleContext';
import { useCabinet } from '@/context/CabinetContext';
import { isChess } from '@/lib/chess/isChess';
import { isMatchPath } from '@/lib/safePath';
import styles from './CabinetNav.module.css';
import { NavIcon } from './navIcons';

const ITEMS = [
  { name: 'learn', href: '/learn' },
  { name: 'chess', href: '/learn/chess' },
  { name: 'words', href: '/learn/words' },
  { name: 'tasks', href: '/learn/tasks' },
  { name: 'homework', href: '/learn/homework' },
  { name: 'achievements', href: '/learn/achievements' },
  { name: 'league', href: '/learn/league' },
  { name: 'top', href: '/learn/top' },
  { name: 'shop', href: '/learn/shop' },
  { name: 'favorites', href: '/learn/favorites' },
  { name: 'notes', href: '/learn/notes' },
  { name: 'profile', href: '/learn/profile' },
];

// Урок, тест и результат относятся к пункту «Учёба», повторение — к словам
function findActive(pathname) {
  if (pathname === '/learn/review') {
    return 'words';
  }
  if (isMatchPath(pathname)) {
    return 'chess';
  }
  return ITEMS.find(({ href }) => href === pathname)?.name ?? 'learn';
}

// Числа у пунктов меню: сколько дел ждёт ученика
function getCounts(tasks) {
  if (!tasks) {
    return {};
  }
  const { quests, daily, puzzle, homework } = tasks;
  const list = [...(quests?.quests ?? []), daily, puzzle].filter(Boolean); // задачи дня может не быть
  return { tasks: list.filter(({ isDone }) => !isDone).length, homework };
}

// Меню: на компьютере слева, на телефоне внизу
export function CabinetNav() {
  const { ui } = useLocale();
  const t = ui.cabinet;
  const active = findActive(usePathname());
  const { user, tasks, current } = useCabinet();
  // «Шахматы» — только в курсе шахмат. В другом курсе сама страница по ссылке всё равно открывается,
  // тогда в меню просто ничего не выделено
  const hasChess = isChess(current?.course);
  const items = ITEMS.filter(({ name }) => name !== 'chess' || hasChess);
  const counts = getCounts(tasks.data);
  const navRef = useRef(null);

  // На телефоне меню шире экрана: показываем открытый пункт
  useEffect(() => {
    navRef.current
      .querySelector('[aria-current]')
      ?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [active, hasChess]);

  return (
    <nav ref={navRef} className={styles.nav} aria-label={t.menu}>
      <Link href="/" className={styles.logo}>
        Klevio
      </Link>
      <CourseButton />
      {/* Ученик этой кнопки не видит. Сами данные панели сервер без прав не отдаст */}
      {user.role !== 'user' && (
        <Link href="/admin" className={styles.item}>
          <NavIcon name="admin" className={styles.icon} />
          {t.toAdmin}
        </Link>
      )}
      {items.map(({ name, href }) => (
        <Link
          key={name}
          href={href}
          className={styles.item}
          aria-current={name === active ? 'page' : undefined}
        >
          <NavIcon name={name} className={styles.icon} />
          {t.nav[name]}
          {counts[name] > 0 && (
            <span className={styles.count}>
              {counts[name]}
              <span className="visually-hidden"> {t.waiting}</span>
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}

// Выбранный курс. Нажатие открывает список своих курсов
function CourseButton() {
  const { ui, getName } = useLocale();
  const t = ui.cabinet;
  const { current, setDialog } = useCabinet();
  if (!current) {
    return null;
  }

  const hero = getCategoryHero(current.course.category?.slug);
  return (
    <button
      type="button"
      className={styles.course}
      style={HERO_THEMES[hero]}
      onClick={() => setDialog('mine')}
    >
      <Character hero={hero} className={styles.courseHero} decorative />
      <span className={styles.courseName}>
        {getName(current.course.title)}
        <small>{t.changeCourse}</small>
      </span>
    </button>
  );
}
