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

// Фон за героями. Незнакомая сцена не должна ломать страницу
export function Scene({ name, className }) {
  const Picture = SCENES[name] ?? SCENES.letters;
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
