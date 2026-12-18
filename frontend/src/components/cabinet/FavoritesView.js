'use client';

import { getCategoryHero } from '@/components/course/categoryHeroes';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApi } from '@/hooks/useApi';
import ru from '@/locales/ru.json';
import { PageState } from './PageState';
import { Row, RowList } from './Row';

const t = ru.cabinet.favorites;

export function FavoritesView() {
  const state = useApi('/users/me/favorite-lessons');

  return (
    <>
      <h1>{ru.cabinet.nav.favorites}</h1>
      <PageState state={state}>
        {(lessons) =>
          lessons.length === 0 ? (
            <EmptyState title={t.empty} text={t.emptyText}>
              <Button href="/learn">{ru.lesson.toLessons}</Button>
            </EmptyState>
          ) : (
            <RowList>
              {lessons.map(({ _id, title, course }) => (
                <Row
                  key={_id}
                  hero={getCategoryHero(course.category?.slug)}
                  title={title}
                  text={course.title}
                >
                  <Button variant="plain" href={`/lessons/${_id}`}>
                    {ru.cabinet.courses.open}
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
