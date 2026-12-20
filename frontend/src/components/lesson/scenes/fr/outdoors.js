import { Arches, FlowerPot } from '../es/parts';
import { Cloud, Cube, Hill, range, Sky, Sun } from '../parts';
import {
  Balloon,
  EiffelTower,
  FLAG,
  LavenderField,
  ParisHouse,
  PlaneTree,
  StreetLamp,
} from './parts';

// Франция на улице. Рисунки из макета design/lesson-france.html, поле 640 × 360

// Окно со ставнями и двумя горшками
function ShutterWindow({ x, y }) {
  return (
    <>
      <path d={`M${x} ${y}h48v60h-48z`} fill="#9edcff" />
      <path d={`M${x + 22} ${y}h4v60h-4zM${x} ${y + 28}h48v4h-48z`} fill="#fff" />
      <path d={`M${x - 16} ${y}h14v60h-14zM${x + 50} ${y}h14v60h-14z`} fill="#1668e3" />
      <FlowerPot x={x - 2} y={y + 52} color="#8d6bf2" />
      <FlowerPot x={x + 26} y={y + 52} />
    </>
  );
}

export function Letters() {
  return (
    <>
      <Sky top="#6cc0ff" bottom="#ffe9d6" />
      <Sun x={80} y={64} />
      <Cloud x={440} y={36} scale={0.8} />
      <Hill y={256} height={40} color="#a8d58a" />
      <EiffelTower x={560} y={300} scale={1.02} />
      <Hill y={304} height={16} color="#7cbf6b" />
      <Cube x={30} y={226} text="É" color="#1668e3" size={76} angle={-8} />
      <Cube x={326} y={258} text="Ç" color="#e0334f" size={66} angle={7} />
      <Cube x={436} y={268} text="À" color="#ffb020" size={58} angle={-6} />
    </>
  );
}

export function Morning() {
  return (
    <>
      <Sky top="#ffb98a" bottom="#ffeecb" />
      <Sun x={320} y={196} color="#fff0a0" r={58} />
      <Cloud x={60} y={44} scale={0.8} />
      <Hill y={226} height={36} color="#c9a6e8" />
      <path d="M0 252h640v108H0z" fill="#6fa35c" />
      <LavenderField y={250} />
      <path d="M500 252v-50h92v50z" fill="#f5dcae" />
      <path d="M490 204l56-34 56 34z" fill="#d9683a" />
      <path d="M536 252v-26h20v26z" fill="#6c8fd0" />
      <PlaneTree x={470} y={256} scale={0.8} />
      <PlaneTree x={616} y={258} scale={0.95} />
    </>
  );
}

export function School() {
  return (
    <>
      <Sky top="#68bbff" bottom="#f4fbff" />
      <Sun x={590} y={56} r={30} />
      <Cloud x={40} y={32} scale={0.8} />
      <path d="M0 288h640v72H0z" fill="#d9cdb8" />
      <ParisHouse x={60} y={292} width={520} height={128} color="#f7e6c8" />
      <path d="M262 292V120h116v172z" fill="#fff4de" />
      <path d="M252 122h136l-68-44z" fill="#5b7396" />
      <circle cx="320" cy="146" r="17" fill="#fff" stroke="#3a4660" strokeWidth="4" />
      <path d="M320 146v-10M320 146h8" stroke="#3a4660" strokeWidth="3" />
      <path d="M296 292v-54a24 24 0 0 1 48 0v54z" fill="#1668e3" />
      <path d="M318 80V34h4v46z" fill="#3a4660" />
      {FLAG.map((color, i) => (
        <path key={color} d={`M${322 + i * 16} 34h16v30h-16z`} fill={color} />
      ))}
      <PlaneTree x={34} y={322} scale={1.2} />
      <PlaneTree x={610} y={322} scale={1.2} />
    </>
  );
}

export function City() {
  return (
    <>
      <Sky top="#79c4ff" bottom="#ffe6cf" />
      <Sun x={84} y={60} color="#fff0a0" r={32} />
      <Cloud x={220} y={30} scale={0.6} />
      <Cloud x={480} y={50} scale={0.7} />
      <EiffelTower x={250} y={300} scale={1.06} />
      <ParisHouse x={-14} y={300} width={150} height={120} />
      <ParisHouse x={440} y={300} width={110} height={140} color="#f1d8ae" />
      <ParisHouse x={552} y={300} width={110} height={112} />
      <path d="M0 298h640v62H0z" fill="#cbbfa9" />
      <path d="M0 298h640v7H0z" fill="#a99c85" />
      <StreetLamp x={168} y={322} />
      <StreetLamp x={414} y={324} scale={1.05} />
    </>
  );
}

export function Home() {
  return (
    <>
      <Sky top="#62b8ff" bottom="#eefaff" />
      <Sun x={70} y={58} />
      <Cloud x={440} y={34} scale={0.8} />
      <Hill y={250} height={36} color="#b6dc95" />
      <path d="M150 306V166h330v140z" fill="#f8e6c4" />
      <path d="M134 168h362l-44-62H178z" fill="#5b7396" />
      <path d="M408 106V72h28v34z" fill="#d9683a" />
      <Arches x={292} y={306} count={1} step={0} width={50} height={92} color="#1668e3" />
      <ShutterWindow x={186} y={196} />
      <ShutterWindow x={396} y={196} />
      <PlaneTree x={70} y={322} scale={1.3} />
      <PlaneTree x={576} y={322} scale={1.3} />
      {range(22).map((i) => (
        <path
          key={i}
          d={`M${i * 30 + 6} 340q-8-20 0-36 8 16 0 36z`}
          fill={i % 2 ? '#9a7be0' : '#8264cc'}
        />
      ))}
      <Hill y={330} height={6} color="#8cc474" />
    </>
  );
}

export function Park() {
  return (
    <>
      <Sky top="#6ec1ff" bottom="#f3fcff" />
      <Cloud x={250} y={28} scale={0.8} />
      <Cloud x={540} y={70} scale={0.6} />
      <Balloon x={96} y={92} scale={1.05} />
      <Balloon x={470} y={70} scale={0.6} />
      <Hill y={248} height={34} color="#a5d886" />
      {range(7).map((i) => (
        <PlaneTree key={i} x={230 + i * 66} y={272} scale={0.66} />
      ))}
      <path d="M0 270h640v90H0z" fill="#8ccb78" />
      <ellipse cx="320" cy="306" rx="250" ry="30" fill="#e9d7b0" />
      <ellipse cx="320" cy="300" rx="120" ry="17" fill="#fff" />
      <ellipse cx="320" cy="298" rx="106" ry="12" fill="#5fc0ee" />
      <path d="M314 296v-40h12v40z" fill="#fff" />
      <path
        d="M320 252q-34-16-44 34M320 252q34-16 44 34M320 252v-18"
        stroke="#bfeaff"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <StreetLamp x={34} y={326} scale={1.1} />
      <StreetLamp x={610} y={326} scale={1.1} />
    </>
  );
}

export function Sea() {
  return (
    <>
      <Sky top="#4fb4ff" bottom="#daf5ff" />
      <Sun x={84} y={62} />
      <Cloud x={400} y={32} scale={0.9} />
      <path d="M0 206h640v154H0z" fill="#1f96d6" />
      <path
        d="M0 236q40-12 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0"
        stroke="#bfeaff"
        strokeWidth="5"
        fill="none"
      />
      {/* Маяк на скале */}
      <path d="M430 222q80-40 210-30v60H430z" fill="#9aa8bd" />
      <path d="M528 200l8-120h36l8 120z" fill="#fff" />
      <path d="M532 140h44l3 26h-50zM535 92h38l2 22h-42z" fill="#e0334f" />
      <path d="M532 80h44v-22h-44z" fill="#ffe89a" />
      <path d="M526 58h56l-28-22z" fill="#1668e3" />
      {/* Яхта */}
      <path d="M150 216h96l-16 22h-64z" fill="#1668e3" />
      <path d="M196 212v-84l48 74z" fill="#fff" />
      <path d="M190 212v-70l-34 62z" fill="#e0334f" />
      {/* Берег и зонтик */}
      <path d="M0 310q160-34 330 0t310-8v58H0z" fill="#f6dba0" />
      {range(5).map((i) => (
        <path
          key={i}
          d={`M${20 + i * 15} 290a38 38 0 0 1 15 0v-26z`}
          fill={i % 2 ? '#fff' : '#1668e3'}
        />
      ))}
      <path d="M55 264v60" stroke="#8a5230" strokeWidth="5" />
    </>
  );
}
