'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { useAction } from '@/hooks/useAction';
import { api } from '@/lib/api';
import styles from './EmailBanner.module.css';

const DONE_MS = 4000; // столько видно «Почта подтверждена!»

// Полоса «Подтвердите почту». Учиться она не мешает и пропадает, когда код введён
export function EmailBanner() {
  const { ui } = useLocale();
  const { user } = useAuth();
  const isWaiting = Boolean(user?.emailUnconfirmedSince);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (!isDone) {
      return undefined;
    }
    const timer = setTimeout(() => setIsDone(false), DONE_MS);
    return () => clearTimeout(timer);
  }, [isDone]);

  if (isWaiting) {
    return <CodeForm key={user._id} email={user.email} onDone={() => setIsDone(true)} />;
  }
  return (
    user &&
    isDone && (
      <p className={`${styles.banner} ${styles.done}`} role="status">
        {ui.auth.confirm.done}
      </p>
    )
  );
}

function CodeForm({ email, onDone }) {
  const { ui, fill, getErrorText } = useLocale();
  const t = ui.auth.confirm;
  const { updateUser } = useAuth();
  const confirming = useAction();
  const resending = useAction();
  const [isSent, setIsSent] = useState(false);
  const { secondsLeft, start } = useCountdown();

  async function handleSubmit(event) {
    event.preventDefault();
    const code = new FormData(event.currentTarget).get('code').trim();
    await confirming.run(async () => {
      const { data } = await api('POST', '/auth/email/confirm', { code });
      onDone();
      updateUser(data);
    });
  }

  function resend() {
    setIsSent(false);
    return resending.run(async () => {
      try {
        const { data } = await api('POST', '/auth/email/code');
        start(data.seconds);
        setIsSent(true);
      } catch (error) {
        if (error.code !== 'EMAIL_CODE_TOO_SOON') {
          throw error;
        }
        start(error.details.seconds); // об этом скажет отсчёт на кнопке
      }
    });
  }

  // Не те символы — для человека это тот же неверный код
  const error =
    confirming.error?.code === 'VALIDATION_ERROR' ? { code: 'EMAIL_CODE_WRONG' } : confirming.error;

  return (
    <section className={styles.banner} aria-label={t.title}>
      <p className={styles.text}>
        <strong>{t.title}</strong> <span className={styles.address}>{fill(t.text, { email })}</span>
      </p>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.code}>
          <Input
            label={t.code}
            hideLabel
            placeholder={t.code}
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            dir="ltr"
            error={error}
          />
        </div>
        <Button type="submit" disabled={confirming.isSending}>
          {t.submit}
        </Button>
        <Button variant="plain" disabled={resending.isSending || secondsLeft > 0} onClick={resend}>
          {secondsLeft > 0 ? fill(t.resendIn, { seconds: secondsLeft }) : t.resend}
        </Button>
      </form>
      <p className={styles.note} role="status">
        {isSent && <strong>{t.sent}. </strong>}
        {resending.error && <strong className={styles.error}>{getErrorText(resending.error)}. </strong>}
        {ui.auth.spam}
      </p>
    </section>
  );
}

// Отсчёт до следующего письма. Сколько ждать, говорит сервер
function useCountdown() {
  const [endsAt, setEndsAt] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    // Считаем от часов: в фоновой вкладке таймер отстаёт
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) {
        clearInterval(timer);
      }
    }, 500);
    return () => clearInterval(timer);
  }, [endsAt]);

  function start(seconds) {
    setSecondsLeft(seconds);
    setEndsAt(Date.now() + seconds * 1000);
  }
  return { secondsLeft, start };
}
