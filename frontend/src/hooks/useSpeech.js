import { useCallback, useEffect, useRef, useState } from 'react';
import { speak, stopSpeaking } from '@/lib/speech';

// Озвучка урока. Одновременно звучит что-то одно.
// active: { block, index } — что читаем сейчас. failedBlock — где нажали, но голоса не нашлось
export function useSpeech(track) {
  const [active, setActive] = useState(null);
  const [failedBlock, setFailedBlock] = useState(null);
  const [isSlow, setIsSlow] = useState(false);
  const latest = useRef(0); // номер последнего запуска: прошлый должен остановиться

  const stop = useCallback(() => {
    latest.current += 1;
    stopSpeaking();
    setActive(null);
  }, []);

  // Ушли на другую страницу или закрыли вкладку — замолчать
  useEffect(() => {
    window.addEventListener('pagehide', stop);
    return () => {
      window.removeEventListener('pagehide', stop);
      stop();
    };
  }, [stop]);

  // Читает строки по очереди. first — номер первой строки в блоке
  async function play(block, texts, first = 0) {
    stop();
    setFailedBlock(null);
    const number = latest.current;

    for (const [i, text] of texts.entries()) {
      setActive({ block, index: first + i });
      const result = await speak(text, track, { isSlow });
      if (latest.current !== number) {
        return; // нажали другое или остановили
      }
      if (result === 'failed') {
        setFailedBlock(block);
        break;
      }
    }
    setActive(null);
  }

  return {
    play,
    stop,
    failedBlock,
    isSlow,
    isPlaying: (block) => active?.block === block,
    isActive: (block, index) => active?.block === block && active.index === index,
    changeSpeed(value) {
      stop();
      setIsSlow(value);
    },
  };
}
