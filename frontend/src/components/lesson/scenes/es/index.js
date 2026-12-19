import { Finish, Mosaic, Stage } from './festive';
import { Calendar, Kitchen, Market, MyRoom, Numbers } from './indoors';
import { City, Home, Letters, Morning, Park, School, Sea } from './outdoors';

// Ключи те же, что в общем списке SCENES. Чего здесь нет, возьмётся оттуда
export const SPANISH_SCENES = {
  letters: Letters,
  sea: Sea,
  morning: Morning,
  park: Park,
  school: School,
  numbers: Numbers,
  city: City,
  room: MyRoom,
  paint: Mosaic,
  home: Home,
  calendar: Calendar,
  shop: Market,
  finish: Finish,
  kitchen: Kitchen,
  stage: Stage,
};
