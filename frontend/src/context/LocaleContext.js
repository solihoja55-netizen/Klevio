'use client';

import { createContext, useContext, useMemo } from 'react';
import { createLocale } from '@/lib/locale';

const LocaleContext = createContext(null);

// Язык и словарь приходят с сервера. Другой язык — сервер присылает новый словарь,
// и все тексты на странице меняются сразу
export function LocaleProvider({ code, dictionary, children }) {
  const locale = useMemo(() => createLocale(code, dictionary), [code, dictionary]);
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}

// Добавляет тексты админ-панели. Ученикам они не загружаются
export function AdminTextsProvider({ dictionary, children }) {
  const { code, ui } = useLocale();
  const locale = useMemo(
    () => createLocale(code, { ...ui, admin: dictionary }),
    [code, ui, dictionary],
  );
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}

// const { ui, fill, plural } = useLocale();
export function useLocale() {
  return useContext(LocaleContext);
}
