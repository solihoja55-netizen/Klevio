import SUBJECTS from '@/lib/subjects.json';

// У предмета, который админ придумал сам, своего значка нет
const DEFAULT_ICON = '📚';

// Предметы с их курсами: сначала из subjects.json по порядку, потом остальные.
// Внутри предмета курсы стоят в том порядке, в каком их создали: он совпадает с порядком в seed
export function groupBySubject(courses) {
  const known = SUBJECTS.map(({ name }) => name);
  const used = [...new Set(courses.map(({ subject }) => subject).filter(Boolean))];
  const names = [
    ...known.filter((name) => used.includes(name)),
    ...used.filter((name) => !known.includes(name)),
  ];

  return names.map((name) => {
    const own = courses
      .filter(({ subject }) => subject === name)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    return {
      name,
      icon: SUBJECTS.find((subject) => subject.name === name)?.icon ?? DEFAULT_ICON,
      courses: own,
      lessonCount: own.reduce((sum, course) => sum + course.lessonCount, 0),
    };
  });
}

// Предмет хранится в адресе раздела, поэтому кнопка «Назад» в браузере работает
export function getSubjectHref(slug, subject) {
  return `/categories/${slug}?subject=${encodeURIComponent(subject)}`;
}
