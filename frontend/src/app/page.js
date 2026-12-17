import { Faq } from '@/components/home/Faq';
import { HeroQuiz } from '@/components/home/HeroQuiz';
import { HowItWorks } from '@/components/home/HowItWorks';
import { Intro } from '@/components/home/Intro';
import { MateInOne } from '@/components/home/MateInOne';
import { Team } from '@/components/home/Team';
import { TryOn } from '@/components/home/TryOn';

// Каталога ещё нет, поэтому кнопки прокручивают к вопросу от героя.
// Когда появится каталог, поменять на /courses
const START_HREF = '#question';

export default function HomePage() {
  return (
    <>
      <Intro startHref={START_HREF} />
      <HowItWorks />
      <HeroQuiz id="question" />
      <MateInOne />
      <TryOn />
      <Faq />
      <Team startHref={START_HREF} />
    </>
  );
}
