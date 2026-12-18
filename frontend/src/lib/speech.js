// На каком языке читать слова. Направление курса (track) → язык голоса
const LANGUAGES = { en: 'en-GB', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', ru: 'ru-RU' };
const VOICES_WAIT_MS = 1500;
const RATE = 0.9;
const SLOW_RATE = 0.6;

let latest = 0; // номер последней просьбы: пока ждали голоса, могли нажать другое или уйти

export function canSpeak(track) {
  return track in LANGUAGES;
}

// Браузер загружает голоса не сразу: если список пуст, немного ждём
function getVoices() {
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  if (voices.length > 0) {
    return Promise.resolve(voices);
  }
  return new Promise((resolve) => {
    function finish() {
      clearTimeout(timer);
      synth.removeEventListener('voiceschanged', finish);
      resolve(synth.getVoices());
    }
    const timer = setTimeout(finish, VOICES_WAIT_MS);
    synth.addEventListener('voiceschanged', finish);
  });
}

// Сначала точный язык (en-GB), потом любой его вариант (en-US).
// Чужой голос не берём: он прочитает слово неправильно
async function findVoice(language) {
  const voices = (await getVoices()).map((voice) => ({
    voice,
    lang: voice.lang.replace('_', '-'), // Android пишет en_GB
  }));
  const found =
    voices.find(({ lang }) => lang === language) ??
    voices.find(({ lang }) => lang.split('-')[0] === language.split('-')[0]);
  return found?.voice ?? null;
}

// Читает текст вслух. Ответ:
// ended — дочитали, stopped — прервали,
// failed — голоса для этого языка на устройстве нет или он не сработал
export async function speak(text, track, { isSlow = false } = {}) {
  if (!('speechSynthesis' in window)) {
    return 'failed';
  }
  latest += 1;
  const number = latest;
  const voice = await findVoice(LANGUAGES[track]);
  if (latest !== number) {
    return 'stopped';
  }
  if (!voice) {
    return 'failed';
  }

  window.speechSynthesis.cancel(); // прошлый текст не договариваем
  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = isSlow ? SLOW_RATE : RATE;
    utterance.onend = () => resolve('ended');
    // interrupted и canceled: человек сам нажал на другое слово
    utterance.onerror = ({ error }) =>
      resolve(['interrupted', 'canceled'].includes(error) ? 'stopped' : 'failed');
    window.speechSynthesis.speak(utterance);
  });
}

export function stopSpeaking() {
  latest += 1;
  window.speechSynthesis?.cancel();
}
