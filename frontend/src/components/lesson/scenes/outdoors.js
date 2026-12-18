import { Cloud, Hill, House, range, Sky, Sun, Tree, Windows } from './parts';

// На улице. Рисунки из макета design/lesson.html, поле 640 × 360

export function Sea() {
  return (
    <>
      <Sky top="#6cc8ff" bottom="#dff4ff" />
      <Sun x={80} y={66} />
      <Cloud x={250} y={50} scale={0.8} />
      <path d="M400 226h170l-28 46H430z" fill="#e8452c" />
      <path d="M430 196h104v30H430z" fill="#fff" />
      <path d="M452 160h24v36h-24zM490 160h24v36h-24z" fill="#16294d" />
      <Windows x={442} y={203} count={4} step={24} color="#7fd0ff" width={14} height={14} />
      <path d="M0 262q40-16 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0V360H0z" fill="#2b8fe0" />
      <path d="M0 298q40-14 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0V360H0z" fill="#1668c4" />
    </>
  );
}

export function Morning() {
  return (
    <>
      <Sky top="#ffb36b" bottom="#ffeab8" />
      <Sun x={330} y={232} color="#fff0a0" r={66} />
      <Cloud x={50} y={66} scale={0.9} />
      <Cloud x={430} y={120} scale={0.7} />
      <Hill y={258} height={46} color="#ffa866" />
      <House x={54} y={286} width={80} height={64} wall="#fff2dc" roof="#e2602f" />
      <House x={500} y={290} width={90} height={74} wall="#ffe4c4" roof="#b8472a" />
      <Hill y={302} height={30} color="#6dbb62" />
      <Tree x={190} y={306} scale={0.9} color="#4ba255" />
    </>
  );
}

export function Park() {
  return (
    <>
      <Sky top="#74ccff" bottom="#e0f6ff" />
      <Sun x={70} y={62} />
      <Cloud x={240} y={56} scale={0.9} />
      <Hill y={250} height={60} color="#a6e3a0" />
      <Tree x={60} y={292} scale={1.3} />
      <Tree x={586} y={286} scale={1.4} color="#2f9a57" />
      <Hill y={296} height={24} color="#63c777" />
      <circle cx="452" cy="322" r="21" fill="#fff" />
      <path d="M452 310l11 8-4 13h-14l-4-13z" fill="#16294d" />
      <path
        d="M20 338h130v-8H20zM32 338v16M136 338v16M20 316h130v-9H20z"
        fill="#b56b36"
        stroke="#b56b36"
        strokeWidth="6"
      />
    </>
  );
}

export function School() {
  return (
    <>
      <Sky top="#79ccff" bottom="#e8f7ff" />
      <Cloud x={30} y={52} scale={0.9} />
      <Sun x={590} y={56} color="#ffd34d" r={32} />
      <path d="M60 290h520V170H60z" fill="#ffcf9e" />
      <path d="M44 170h552l-30-34H74z" fill="#c8482f" />
      <path d="M250 290h140V116H250z" fill="#ffdfba" />
      <path d="M236 118h168l-84-60z" fill="#c8482f" />
      <circle cx="320" cy="134" r="19" fill="#fff" stroke="#16294d" strokeWidth="4" />
      <path d="M320 123v11h8" stroke="#16294d" strokeWidth="3" fill="none" />
      <path d="M320 60V24" stroke="#16294d" strokeWidth="4" />
      <path d="M322 24h38l-9 11 9 11h-38z" fill="#1668e3" />
      <path d="M294 290v-72h52v72z" fill="#8a5230" />
      <Windows x={82} y={194} count={4} step={42} color="#bfe6ff" width={26} height={40} />
      <Windows x={408} y={194} count={4} step={42} color="#bfe6ff" width={26} height={40} />
      <Hill y={304} height={16} color="#63c777" />
    </>
  );
}

export function City() {
  return (
    <>
      <Sky top="#6fc3ff" bottom="#ffe9c9" />
      <Sun x={560} y={70} color="#fff0a0" r={34} />
      <Cloud x={40} y={48} scale={0.8} />
      <path
        d="M20 290V180h60v110zM90 290V140h50v150zM500 290V150h56v140zM566 290V190h60v100z"
        fill="#9cc6ea"
      />
      <Windows x={32} y={196} count={2} step={24} color="#fff" width={13} height={16} />
      <Windows x={100} y={158} count={2} step={20} color="#fff" width={11} height={15} />
      <Windows x={512} y={168} count={2} step={22} color="#fff" width={12} height={16} />
      <path d="M180 296V196h280v100z" fill="#e8c48e" />
      <path d="M262 296V150h116v146z" fill="#f3d6a4" />
      <path d="M282 296v-74q38-58 76 0v74z" fill="#1c6f9c" />
      <path d="M190 196q0-66 34-74 34 8 34 74zM382 196q0-66 34-74 34 8 34 74z" fill="#1fa8b8" />
      <path d="M262 150h116v12H262z" fill="#1668b0" />
      <path d="M160 296V130h18v166zM462 296V130h18v166z" fill="#e0b87c" />
      <Hill y={306} height={12} color="#7ccb85" />
    </>
  );
}

export function Home() {
  return (
    <>
      <Sky top="#8bd4ff" bottom="#eefaff" />
      <Sun x={70} y={56} />
      <Cloud x={440} y={48} scale={0.8} />
      <Hill y={262} height={36} color="#a6e3a0" />
      <House x={150} y={304} width={330} height={140} wall="#fff0d4" roof="#e2602f" />
      <Windows x={180} y={186} count={2} step={56} color="#8fd4ff" width={42} height={46} />
      <Windows x={366} y={186} count={2} step={56} color="#8fd4ff" width={42} height={46} />
      <path d="M404 118V66h30v66z" fill="#b8472a" />
      <path
        d="M315 130c-20-15-20-26-10-31 5-2 9 1 10 5 1-4 5-7 10-5 10 5 10 16-10 31z"
        fill="#fff"
      />
      <Tree x={66} y={310} scale={1.2} />
      <Tree x={580} y={312} scale={1.3} color="#2f9a57" />
      <Hill y={312} height={14} color="#63c777" />
    </>
  );
}

export function Airport() {
  return (
    <>
      <Sky top="#4fa8f7" bottom="#ffe3c4" />
      <Sun x={580} y={64} color="#fff0a0" r={32} />
      <Cloud x={30} y={60} scale={0.9} />
      <Cloud x={420} y={40} scale={0.7} />
      <path d="M470 290V150h26v140z" fill="#dfe7f2" />
      <path d="M446 150l10-44h54l10 44z" fill="#1668e3" />
      <path d="M456 142l6-26h42l6 26z" fill="#bfe9ff" />
      <g transform="translate(120 128) rotate(-14)">
        <path d="M0 24Q0 0 34 0h196q40 4 48 24-8 20-48 20H34Q0 46 0 24z" fill="#fff" />
        <path d="M10 6L-14-44h30L54 2z" fill="#ff5f5f" />
        <path d="M112 26l-58 70h34l82-66z" fill="#c5d4ea" />
        <path d="M120 4L92-38h24l56 42z" fill="#dfe7f2" />
        <path d="M240 8q22 2 30 12h-34z" fill="#16294d" />
        {range(8).map((i) => (
          <circle key={i} cx={56 + i * 21} cy="17" r="6" fill="#3f9cf5" />
        ))}
      </g>
      <path d="M0 290h640v70H0z" fill="#5f7089" />
      <path
        d="M20 326h70v8H20zM130 326h70v8h-70zM240 326h70v8h-70zM350 326h70v8h-70zM460 326h70v8h-70zM570 326h60v8h-60z"
        fill="#fff"
      />
    </>
  );
}

export function Mountains() {
  return (
    <>
      <Sky top="#5db3f7" bottom="#fff0d8" />
      <Sun x={90} y={70} />
      <Cloud x={300} y={36} scale={0.8} />
      <Cloud x={520} y={70} scale={0.6} />
      <path d="M-20 300L130 120l90 110 110-160 130 190 70-90 130 130z" fill="#8aa5d0" />
      <path
        d="M130 120l-40 48 26-8 18 16 20-12 18 8zM330 70l-46 67 26-8 22 18 20-16 28 14zM530 170l-26 34 18-4 14 10 22-6z"
        fill="#fff"
      />
      <path d="M330 70V34" stroke="#16294d" strokeWidth="5" />
      <path d="M332 34l34 10-34 12z" fill="#ff5f5f" />
      <Hill y={268} height={34} color="#6fc58a" />
      <Tree x={40} y={312} scale={1} color="#2f8f58" />
      <Tree x={96} y={326} scale={0.8} />
      <Tree x={590} y={316} scale={1.1} color="#2f8f58" />
      <path d="M330 360q-10-40 30-56t-6-40" stroke="#f3dca8" strokeWidth="16" fill="none" />
      <Hill y={330} height={10} color="#4fb273" />
    </>
  );
}
