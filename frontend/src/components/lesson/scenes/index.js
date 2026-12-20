import { SPANISH_SCENES } from './es';
import { FRENCH_SCENES } from './fr';
import { Airport, City, Home, Morning, Mountains, Park, School, Sea } from './outdoors';
import { Calendar, Kitchen, Library, MyRoom, Office, SchoolBoard, Shop } from './indoors';
import { Chess, Code, Finish, Letters, Numbers, Rainbow, Stage } from './festive';

// Ключ — имя сцены в базе. Такой же список есть на сервере: utils/visualOptions.js
export const SCENES = {
  letters: Letters,
  sea: Sea,
  morning: Morning,
  park: Park,
  school: School,
  numbers: Numbers,
  city: City,
  room: MyRoom,
  paint: Rainbow,
  home: Home,
  calendar: Calendar,
  shop: Shop,
  finish: Finish,
  chess: Chess,
  board: SchoolBoard,
  office: Office,
  airport: Airport,
  mountains: Mountains,
  kitchen: Kitchen,
  library: Library,
  stage: Stage,
  code: Code,
};

// Свои рисунки для курса языка, ключ — track курса. Чтобы добавить немецкие:
// папка de по образцу fr и строка de: GERMAN_SCENES здесь. Можно нарисовать не все сцены
const TRACK_SCENES = {
  es: SPANISH_SCENES,
  fr: FRENCH_SCENES,
};

// Фон за героями: сначала рисунок языка, потом общий.
// Незнакомая сцена не должна ломать страницу
export function Scene({ name, track, className }) {
  const Picture = TRACK_SCENES[track]?.[name] ?? SCENES[name] ?? SCENES.letters;
  return (
    <svg
      viewBox="0 0 640 360"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden="true"
    >
      <Picture />
    </svg>
  );
}
