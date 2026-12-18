'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

// Кто уже вошёл, с главной сразу попадает в кабинет. Сама ничего не показывает
export function ToCabinet() {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === 'user') {
      router.replace('/learn');
    }
  }, [status, router]);

  return null;
}
