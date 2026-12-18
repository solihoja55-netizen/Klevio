import { Button } from '@/components/ui/Button';
import { useApi } from '@/hooks/useApi';
import { fill, plural } from '@/lib/text';
import ru from '@/locales/ru.json';
import { PageState } from './PageState';

const t = ru.cabinet.top;

// me — meta.me из API топа: { place, earned, next: { place, need } }. У админов null
export function getPlaceText(me) {
  if (!me) {
    return t.admin;
  }
  if (me.next) {
    const diamonds = plural(me.next.need, ru.diamondCount);
    return fill(t.next, { place: me.next.place, diamonds });
  }
  return me.place ? t.first : t.start;
}

// Место в мире сбоку на «Учёбе»
export function MyPlace() {
  const state = useApi('/leaderboard?scope=world&limit=1');

  return (
    <PageState state={state}>
      {() => (
        <>
          {state.meta.me?.place && <p>{fill(t.mine, { place: state.meta.me.place })}</p>}
          <p>{getPlaceText(state.meta.me)}</p>
          <Button variant="plain" href="/learn/top">
            {t.open}
          </Button>
        </>
      )}
    </PageState>
  );
}
