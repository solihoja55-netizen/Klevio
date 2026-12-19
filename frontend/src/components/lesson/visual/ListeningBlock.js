import { useLocale } from '@/context/LocaleContext';
import { VoiceProblem } from './Block';
import styles from './ListeningBlock.module.css';

// Высота и задержка палочек «волны». Числа подобраны, чтобы палочки были разными
const WAVE = Array.from({ length: 44 }, (item, i) => ({
  '--height': `${24 + Math.floor(Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 76)}%`,
  '--delay': `-${((i * 0.13) % 1).toFixed(2)}s`,
}));

// Читает вслух текст из блока «Читаем». Скорость действует и на слова с примерами
export function ListeningBlock({ lines, speech }) {
  const { ui } = useLocale();
  const t = ui.lesson.visual;
  const SPEEDS = [
    { text: t.normal, isSlow: false },
    { text: t.slow, isSlow: true },
  ];
  const isPlaying = speech.isPlaying('reading');

  function handlePlay() {
    if (isPlaying) {
      speech.stop();
      return;
    }
    speech.play(
      'reading',
      lines.map(({ text }) => text),
    );
  }

  return (
    <section className={styles.block}>
      <div className={styles.head}>
        <span className={styles.number} aria-hidden="true">
          5
        </span>
        <h2>{t.listening}</h2>
      </div>
      <button
        type="button"
        className={styles.play}
        aria-label={isPlaying ? t.stop : t.play}
        onClick={handlePlay}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={isPlaying ? 'M5 5h14v14H5z' : 'M6 3l15 9-15 9z'} />
        </svg>
      </button>
      <div className={`${styles.wave} ${isPlaying ? styles.playing : ''}`} aria-hidden="true">
        {WAVE.map((style, i) => (
          <i key={i} style={style} />
        ))}
      </div>
      <div className={styles.speeds} role="group" aria-label={t.speed}>
        {SPEEDS.map(({ text, isSlow }) => (
          <button
            key={text}
            type="button"
            aria-pressed={speech.isSlow === isSlow}
            onClick={() => speech.changeSpeed(isSlow)}
          >
            {text}
          </button>
        ))}
      </div>
      {speech.failedBlock === 'reading' && <VoiceProblem />}
    </section>
  );
}
