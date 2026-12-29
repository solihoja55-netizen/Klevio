import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';

// Переход в следующий уровень из кабинета: начинает курс и открывает урок, на котором ученик остановился
export function useOpenLevel() {
  const { getErrorText } = useLocale();
  const { startCourse, showToast } = useCabinet();
  const router = useRouter();
  const [isOpening, setIsOpening] = useState(false);

  async function openLevel(courseId) {
    setIsOpening(true);
    try {
      const { nextLessonId } = await startCourse(courseId);
      router.push(nextLessonId ? `/lessons/${nextLessonId}` : '/learn');
    } catch (error) {
      showToast(getErrorText(error));
    } finally {
      setIsOpening(false);
    }
  }

  return { isOpening, openLevel };
}
