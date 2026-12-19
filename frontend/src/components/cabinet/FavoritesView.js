'use client';

import { getCategoryHero } from '@/components/course/categoryHeroes';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { PageState } from './PageState';
import { Row, RowList } from './Row';

export function FavoritesView() {
  const { ui, getName } = useLocale();
  const t = ui.cabinet.favorites;
  const state = useApi('/users/me/favorite-lessons');

  return (
    <>
      <h1>{ui.cabinet.nav.favorites}</h1>
      <PageState state={state}>
        {(lessons) =>
          lessons.length === 0 ? (
            <EmptyState title={t.empty} text={t.emptyText}>
              <Button href="/learn">{ui.lesson.toLessons}</Button>
            </EmptyState>
          ) : (
            <RowList>
              {lessons.map(({ _id, title, course }) => (
                <Row
                  key={_id}
                  hero={getCategoryHero(course.category?.slug)}
                  title={title}
                  text={getName(course.title)}
                >
                  <Button variant="plain" href={`/lessons/${_id}`}>
                    {ui.cabinet.courses.open}
                  </Button>
                </Row>
              ))}
            </RowList>
          )
        }
      </PageState>
    </>
  );
}
