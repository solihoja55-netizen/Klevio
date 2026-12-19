import { Button } from '@/components/ui/Button';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { PageState } from './PageState';

// me — meta.me из API топа: { place, earned, next: { place, need } }. У админов null
export function getPlaceText(me, locale) {
  const { ui, fill, plural } = locale;
  const t = ui.cabinet.top;
  if (!me) {
    return t.admin;
  }
  if (me.next) {
    const diamonds = plural(me.next.need, ui.diamondCount);
    return fill(t.next, { place: me.next.place, diamonds });
  }
  return me.place ? t.first : t.start;
}

// Место в мире сбоку на «Учёбе»
export function MyPlace() {
  const locale = useLocale();
  const { ui, fill } = locale;
  const t = ui.cabinet.top;
  const state = useApi('/leaderboard?scope=world&limit=1');

  return (
    <PageState state={state}>
      {() => (
        <>
          {state.meta.me?.place && <p>{fill(t.mine, { place: state.meta.me.place })}</p>}
          <p>{getPlaceText(state.meta.me, locale)}</p>
          <Button variant="plain" href="/learn/top">
            {t.open}
          </Button>
        </>
      )}
    </PageState>
  );
}
