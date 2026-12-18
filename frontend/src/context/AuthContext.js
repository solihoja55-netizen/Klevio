'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { login, logout, refreshSession, register, watchSession } from '@/lib/session';

const AuthContext = createContext(null);

// status: loading (ещё не знаем), guest (гость), user (вошёл), error (сервер не ответил)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');

  // Токен в памяти пропадает при перезагрузке страницы, поэтому получаем новый по cookie
  const restore = useCallback(async () => {
    setStatus('loading');
    try {
      await refreshSession();
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    const stopWatching = watchSession((nextUser) => {
      setUser(nextUser);
      setStatus(nextUser ? 'user' : 'guest');
    });
    restore();
    return stopWatching;
  }, [restore]);

  // Загружает ученика заново, например когда изменились алмазы
  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api('GET', '/users/me');
      // Пока ждали ответ, могли выйти или войти под другим именем
      setUser((current) => (current?._id === data._id ? data : current));
    } catch {
      // Не получилось обновить: показываем прежние данные
    }
  }, []);

  // Ставит данные ученика из ответа сервера, например после изменения профиля
  const updateUser = useCallback((data) => {
    setUser((current) => (current?._id === data._id ? data : current));
  }, []);

  // Человек вернулся на вкладку: алмазы могли измениться в другой
  const isUser = status === 'user';
  useEffect(() => {
    if (!isUser) {
      return undefined;
    }
    function handleVisible() {
      if (document.visibilityState === 'visible') {
        refreshUser();
      }
    }
    document.addEventListener('visibilitychange', handleVisible);
    return () => document.removeEventListener('visibilitychange', handleVisible);
  }, [isUser, refreshUser]);

  return (
    <AuthContext value={{ user, status, restore, refreshUser, updateUser, login, register, logout }}>
      {children}
    </AuthContext>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
