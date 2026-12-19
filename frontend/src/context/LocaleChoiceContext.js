'use client';

import { createContext, useContext, useEffect, useRef, useState, useTransition } from 'react';
import { LocaleDialog } from '@/components/layout/LocaleDialog';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { api } from '@/lib/api';
import { saveLocale } from '@/lib/localeAction';
import { isLocale } from '@/lib/locales';

const ChoiceContext = createContext(null);

// Выбор языка: окно и сохранение. browser — язык браузера, isChosen — выбирали ли язык раньше
export function LocaleChoiceProvider({ browser, isChosen, children }) {
  const { user, status } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, startSaving] = useTransition();
  const [hasError, setHasError] = useState(false);

  function choose(code) {
    setHasError(false);
    startSaving(async () => {
      try {
        await saveLocale(code);
        setIsOpen(false);
      } catch {
        setHasError(true);
      }
    });
  }

  useAccountLocale(isChosen, choose);

  // Первый заход. Ждём, пока станет ясно, вошёл ли человек: его язык может быть в профиле
  const isFirstVisit = !isChosen && status !== 'loading' && !isLocale(user?.language);

  return (
    <ChoiceContext value={() => setIsOpen(true)}>
      {children}
      {(isOpen || isFirstVisit) && (
        <LocaleDialog
          browser={browser}
          isFirstVisit={isFirstVisit}
          isSaving={isSaving}
          hasError={hasError}
          onChoose={choose}
          onClose={() => setIsOpen(false)}
        />
      )}
    </ChoiceContext>
  );
}

// Функция, которая открывает окно выбора языка
export function useLocaleDialog() {
  return useContext(ChoiceContext);
}

// Язык в профиле. Вошли в аккаунт — берём язык оттуда. Дальше наоборот:
// человек меняет язык на сайте, а профиль его запоминает
function useAccountLocale(isChosen, choose) {
  const { code } = useLocale();
  const { user, status, updateUser } = useAuth();
  const wasGuest = useRef(false); // false после перезагрузки страницы: тогда верим cookie

  const userId = user?._id;
  useEffect(() => {
    if (!userId) {
      wasGuest.current = status === 'guest';
      return;
    }
    const isEntering = wasGuest.current || !isChosen;
    wasGuest.current = false;

    if (isEntering && isLocale(user.language)) {
      if (user.language !== code || !isChosen) {
        choose(user.language);
      }
    } else if (isChosen && user.language !== code) {
      // Не получилось — не страшно: язык уже в cookie, а в профиль попадёт в следующий раз
      api('PATCH', '/users/me', { language: code }, { ownerId: userId }).then(
        ({ data }) => updateUser(data),
        () => {},
      );
    }
    // user.language здесь нет нарочно: если язык сменили в другой вкладке, эта не должна его вернуть
  }, [userId, status, code, isChosen]);
}
