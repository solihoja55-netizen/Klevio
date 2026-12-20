import { Finish, Montmartre, Stage } from './festive';
import { Bakery, Calendar, Kitchen, MyRoom, Numbers } from './indoors';
import { City, Home, Letters, Morning, Park, School, Sea } from './outdoors';

// Ключи те же, что в общем списке SCENES. Чего здесь нет, возьмётся оттуда
export const FRENCH_SCENES = {
  letters: Letters,
  sea: Sea,
  morning: Morning,
  park: Park,
  school: School,
  numbers: Numbers,
  city: City,
  room: MyRoom,
  paint: Montmartre,
  home: Home,
  calendar: Calendar,
  shop: Bakery,
  finish: Finish,
  kitchen: Kitchen,
  stage: Stage,
};
