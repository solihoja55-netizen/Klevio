import { Faq } from '@/components/home/Faq';
import { HeroQuiz } from '@/components/home/HeroQuiz';
import { HowItWorks } from '@/components/home/HowItWorks';
import { Intro } from '@/components/home/Intro';
import { MateInOne } from '@/components/home/MateInOne';
import { Team } from '@/components/home/Team';
import { ToCabinet } from '@/components/home/ToCabinet';
import { TryOn } from '@/components/home/TryOn';

// Сюда ведут кнопки «Начать учиться» и «Выбрать курс»
const START_HREF = '/courses';

export default function HomePage() {
  return (
    <>
      <ToCabinet />
      <Intro startHref={START_HREF} />
      <HowItWorks />
      <HeroQuiz />
      <MateInOne />
      <TryOn />
      <Faq />
      <Team startHref={START_HREF} />
    </>
  );
}
