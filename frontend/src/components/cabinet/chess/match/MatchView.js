'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { BackLink } from '@/components/course/BackLink';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Loader } from '@/components/ui/Loader';
import { useLocale } from '@/context/LocaleContext';
import { useMatch } from '@/hooks/useMatch';
import { getMatchPath } from '@/lib/chess/match';
import { MatchBoard } from './MatchBoard';
import { MatchCall } from './MatchCall';
import { MatchInvite } from './MatchInvite';

// Страница партии с другом: приглашение, сама партия или объяснение, почему её нельзя открыть
export function MatchView({ code }) {
  const { ui } = useLocale();
  const party = useMatch(code);
  const { match } = party;
  const router = useRouter();

  // Оба согласились на реванш: сервер уже создал новую партию
  const nextCode = match?.nextCode;
  useEffect(() => {
    if (nextCode) {
      router.replace(getMatchPath(nextCode));
    }
  }, [nextCode, router]);

  return (
    <>
      <BackLink href="/learn/chess" text={ui.cabinet.nav.chess} />
      <h1>{ui.chess.match.play}</h1>
      <Content party={party} />
    </>
  );
}

function Content({ party }) {
  const { ui, getErrorText } = useLocale();
  const { match, error, reload } = party;
  if (error) {
    return (
      <div role="alert">
        <EmptyState title={getErrorText(error)}>
          <Button href="/learn/chess?tab=online">{ui.chess.match.play}</Button>
          {error.status >= 500 && (
            <Button variant="plain" onClick={reload}>
              {ui.common.retry}
            </Button>
          )}
        </EmptyState>
      </div>
    );
  }
  if (!match) {
    return <Loader />;
  }
  if (match.status === 'waiting') {
    return match.isMine ? <MatchInvite invite={match} /> : <MatchCall party={party} />;
  }
  return <MatchBoard party={party} />;
}
