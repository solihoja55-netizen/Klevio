// Делит уроки курса на разделы по классам (course.startPoints).
// Раздел начинается со своего урока и идёт до начала следующего.
// Возвращает [{ number, label, first, lessons }], first — номер первого урока раздела.
// Пустой список — у курса нет классов, уроки показывают одним списком
export function splitSections({ lessons, startPoints = [] }) {
  const points = startPoints.filter(({ lesson }) => lesson <= lessons.length);
  if (points.length === 0) {
    return [];
  }
  // Первый класс начинается не с первого урока: уроки до него — раздел без названия
  const starts = points[0].lesson > 1 ? [{ label: null, lesson: 1 }, ...points] : points;
  return starts.map(({ label, lesson }, i) => ({
    number: i + 1,
    label,
    first: lesson,
    lessons: lessons.slice(lesson - 1, starts[i + 1] && starts[i + 1].lesson - 1),
  }));
}

// Раздел, который открыт сразу: с текущим уроком. Курс не начат — первый, пройден — последний
export function getCurrentSection(sections, progress) {
  if (!progress) {
    return sections[0];
  }
  return (
    sections.find(({ lessons }) => lessons.some(({ _id }) => _id === progress.nextLessonId)) ??
    sections.at(-1)
  );
}
