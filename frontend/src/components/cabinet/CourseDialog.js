import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Tag } from '@/components/ui/Tag';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { CoursePicker } from './CoursePicker';
import { RemoveCourseDialog } from './RemoveCourseDialog';
import { CourseRow, RowList } from './Row';
import styles from './Row.module.css';

// Окно с курсами: сначала свои (mine), потом выбор нового (all)
export function CourseDialog() {
  const { ui, fill, getName } = useLocale();
  const t = ui.cabinet.courses;
  const { courses, dialog, setDialog, startCourse, selectCourse, showToast } = useCabinet();
  const router = useRouter();
  const [isStarting, setIsStarting] = useState(false);

  function close() {
    setDialog(null);
  }

  function open(courseId) {
    selectCourse(courseId);
    close();
    router.push('/learn');
  }

  // Ошибку показывает CoursePicker, окно при этом остаётся открытым
  async function add(course) {
    const isMine = courses.data?.some((item) => item.course._id === course._id);
    setIsStarting(true);
    try {
      await startCourse(course._id);
      showToast(isMine ? t.already : fill(t.added, { title: getName(course.title) }));
      close();
      router.push('/learn');
    } finally {
      setIsStarting(false);
    }
  }

  if (dialog === 'all') {
    return (
      <Dialog title={t.pickTitle} onClose={close}>
        <CoursePicker onPick={add} isStarting={isStarting} />
      </Dialog>
    );
  }
  return (
    <Dialog title={t.mine} onClose={close}>
      <MyCourses onOpen={open} />
      <Button onClick={() => setDialog('all')}>{t.another}</Button>
    </Dialog>
  );
}

// Мои курсы: в окне и в профиле
export function MyCourses({ onOpen }) {
  const { ui, fill, getName } = useLocale();
  const t = ui.cabinet.courses;
  const { courses, current } = useCabinet();
  const [removing, setRemoving] = useState(null); // курс, который хотят убрать

  if (courses.data.length === 0) {
    return <p>{t.noneText}</p>; // убрали последний курс
  }
  return (
    <>
      <RowList>
        {courses.data.map(({ course, progress }) => (
          <CourseRow key={course._id} course={course} progress={progress}>
            <span className={styles.actions}>
              {course._id === current.course._id ? (
                <Tag tone="ok">{t.now}</Tag>
              ) : (
                <Button variant="plain" onClick={() => onOpen(course._id)}>
                  {t.open}
                </Button>
              )}
              <Button
                variant="danger"
                aria-label={fill(t.removeName, { title: getName(course.title) })}
                onClick={() => setRemoving(course)}
              >
                {t.remove}
              </Button>
            </span>
          </CourseRow>
        ))}
      </RowList>
      {removing && <RemoveCourseDialog course={removing} onClose={() => setRemoving(null)} />}
    </>
  );
}
