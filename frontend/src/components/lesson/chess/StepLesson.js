import { BackLink } from '@/components/course/BackLink';
import { useLocale } from '@/context/LocaleContext';
import { ContentLanguage, getContentLang } from '../ContentLanguage';
import { FavoriteButton } from '../FavoriteButton';
import { ChessSteps } from './ChessSteps';
import styles from './ChessSteps.module.css';

// Урок шахмат без карточек теории: всё объясняют сами шаги
export function StepLesson({ lesson, position, onBoardDone }) {
  const { ui } = useLocale();
  const lang = getContentLang({ ...lesson.course, contentLocale: lesson.contentLocale });
  return (
    <div className={styles.lesson}>
      <div className={styles.head}>
        <BackLink href="/learn" text={ui.lesson.toLessons} />
        <span>{position}</span>
      </div>
      <h1 className={styles.title} lang={lang} dir="auto">
        {lesson.title}
      </h1>
      <ChessSteps lessonId={lesson._id} onDone={onBoardDone} />
      <div className={styles.extra}>
        <ContentLanguage lang={lang} />
        <FavoriteButton lessonId={lesson._id} initialIsFavorite={lesson.isFavorite} />
      </div>
    </div>
  );
}
