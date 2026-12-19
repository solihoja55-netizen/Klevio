'use client';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Banner } from './Banner';
import { getCategoryHero } from './categoryHeroes';
import { CourseGrid } from './CourseGrid';
import { hasFlag } from './Flag';
import { LevelPicker } from './LevelPicker';

export function CategoryView({ slug }) {
  const { ui, getErrorText, getName } = useLocale();
  const t = ui.category;
  const categories = useApi('/categories');
  const courses = useApi(`/courses?category=${encodeURIComponent(slug)}&limit=50`);

  const category = categories.data?.find((item) => item.slug === slug);
  usePageTitle(getName(category?.name));

  // Сначала раздел: если его нет, ответ о курсах уже не важен
  if (categories.data && !category) {
    return (
      <Section>
        <EmptyState titleAs="h1" title={t.notFound} text={t.notFoundText}>
          <Button href="/courses">{t.back}</Button>
        </EmptyState>
      </Section>
    );
  }

  // Пока разделы не пришли, ошибка курсов может означать лишь опечатку в адресе
  if (categories.isLoading || (category && courses.isLoading)) {
    return (
      <Section>
        <Loader />
      </Section>
    );
  }

  const failed = [categories, courses].filter(({ error }) => error);
  if (failed.length > 0) {
    return (
      <Section>
        <ErrorState
          titleAs="h1"
          text={getErrorText(failed[0].error)}
          onRetry={() => failed.forEach(({ reload }) => reload())}
        />
      </Section>
    );
  }
  return <CategoryCourses category={category} courses={courses.data} total={courses.meta.total} />;
}

// Языки стоят на лестнице уровней, остальные курсы — на карточках
function CategoryCourses({ category, courses, total }) {
  const { ui, fill, plural, getName } = useLocale();
  const t = ui.category;
  const BACK = { href: '/courses', text: t.back };
  const hero = getCategoryHero(category.slug);
  const trackCourses = courses.filter(({ track }) => hasFlag(track));
  const otherCourses = courses.filter(({ track }) => !hasFlag(track));
  const hasLadder = trackCourses.length > 0;

  return (
    <>
      {hasLadder ? (
        <LevelPicker courses={trackCourses} back={BACK} />
      ) : (
        <Banner hero={hero} back={BACK} title={getName(category.name)}>
          <p>
            {plural(category.courseCount, ui.courseCount)}. {fill(t.helper, { hero: ui.heroes[hero] })}
          </p>
        </Banner>
      )}
      {otherCourses.length > 0 && (
        <Section>
          {hasLadder && <h2>{t.other}</h2>}
          <CourseGrid
            courses={otherCourses}
            total={total - trackCourses.length}
            getHero={() => hero}
          />
        </Section>
      )}
      {courses.length === 0 && (
        <Section>
          <EmptyState title={t.empty} text={t.emptyText}>
            <Button href="/courses">{t.back}</Button>
          </EmptyState>
        </Section>
      )}
    </>
  );
}
