import { range, Room, Windows } from './parts';

// В помещении. Рисунки из макета design/lesson.html, поле 640 × 360

const BOOK_COLORS = ['#1668e3', '#ff5f5f', '#37c77f', '#ffb020', '#8d6bf2', '#1fa8b8', '#e2602f'];

// Сегодня — синий день, выходные — розовые
function getDayColor(i) {
  if (i === 7) {
    return '#1668e3';
  }
  return i % 5 === 4 ? '#ffd9d9' : '#e4ecf8';
}

// Книги разной высоты и цвета. Числа подобраны так, чтобы полки не были одинаковыми
function BookShelf({ y, row }) {
  return (
    <>
      <path d={`M20 ${y + 62}h600v10H20z`} fill="#7a4a28" />
      {range(26).map((i) => {
        const height = 40 + ((i * 7 + row * 13) % 20);
        return (
          <rect
            key={i}
            x={28 + i * 22.6}
            y={y + 62 - height}
            width={17 + ((i * 3 + row) % 4)}
            height={height}
            rx="3"
            fill={BOOK_COLORS[(i * 3 + row * 2) % 7]}
          />
        );
      })}
    </>
  );
}

export function MyRoom() {
  return (
    <>
      <Room wall="#ffe7c2" floor="#c98a52" />
      <rect x="30" y="50" width="130" height="130" rx="8" fill="#fff" />
      <path d="M40 60h110v110H40z" fill="#9edcff" />
      <path d="M95 60v110M40 115h110" stroke="#fff" strokeWidth="8" />
      <path d="M510 60h96v212h-96z" fill="#9a6237" />
      <path d="M522 74h72v74h-72zM522 164h72v90h-72z" fill="#b5784a" />
      <circle cx="522" cy="158" r="6" fill="#ffd34d" />
      <path
        d="M14 300h170v-14H14zM30 300v46M168 300v46"
        fill="#7a4a28"
        stroke="#7a4a28"
        strokeWidth="9"
      />
      <circle cx="96" cy="266" r="21" fill="#ff9a2e" />
      <path d="M96 245q10-13 20-7-7 11-20 7z" fill="#37a862" />
      <path d="M250 20h120v70H250z" fill="#fff" />
      <path d="M256 84l34-36 24 24 18-15 32 27z" fill="#37c77f" />
    </>
  );
}

export function Calendar() {
  return (
    <>
      <Room wall="#cdeeff" floor="#8fb8dd" />
      <rect x="24" y="34" width="216" height="216" rx="18" fill="#fff" />
      <path d="M24 52q0-18 18-18h180q18 0 18 18v34H24z" fill="#ff5f5f" />
      <path d="M74 20v32M190 20v32" stroke="#16294d" strokeWidth="10" strokeLinecap="round" />
      {range(20).map((i) => (
        <rect
          key={i}
          x={42 + (i % 5) * 37}
          y={102 + Math.floor(i / 5) * 35}
          width="28"
          height="26"
          rx="7"
          fill={getDayColor(i)}
        />
      ))}
      <circle cx="572" cy="90" r="46" fill="#fff" stroke="#16294d" strokeWidth="8" />
      <path
        d="M572 62v28l18 12"
        stroke="#16294d"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M528 300h100v-22H528zM536 278h84v-20h-84z" fill="#ffb020" />
      <path d="M536 278h84v-20h-84z" fill="#37c77f" />
    </>
  );
}

export function Shop() {
  return (
    <>
      <Room wall="#fff0cf" floor="#d79a5e" />
      <path d="M20 108h600v34H20z" fill="#fff" />
      {range(10).map((i) => (
        <path key={i} d={`M${20 + i * 60} 60h60v62q-30 32-60 0z`} fill={i % 2 ? '#fff' : '#ff5f5f'} />
      ))}
      <path d="M20 190h130v10H20zM490 190h130v10H490z" fill="#a8673a" />
      <path d="M36 190v-38q0-9 10-9h28q10 0 10 9v38z" fill="#1668e3" />
      <path d="M48 146q12-24 24 0" stroke="#16294d" strokeWidth="5" fill="none" />
      <circle cx="118" cy="168" r="21" fill="#ff9a2e" />
      <path
        d="M506 190v-32h40v32zM546 166q18 0 18 10t-18 10"
        fill="#fff"
        stroke="#16294d"
        strokeWidth="4"
      />
      <path d="M576 190v-44h34v44z" fill="#37c77f" />
      <path d="M0 306h640v54H0z" fill="#8a5230" />
      <path d="M34 264h86l22 21-22 21H34z" fill="#ffd34d" />
      <circle cx="118" cy="285" r="6" fill="#8a5230" />
      <text x="44" y="295" fontWeight="900" fontSize="28" fill="#16294d">$25</text>
    </>
  );
}

export function SchoolBoard() {
  return (
    <>
      <Room wall="#ffe3b0" floor="#c98a52" />
      <rect x="20" y="26" width="600" height="210" rx="14" fill="#a8673a" />
      <rect x="34" y="40" width="572" height="182" rx="6" fill="#1f6b55" />
      <g fontWeight="900" fill="#fff" fontSize="40">
        <text x="56" y="100">x + 3 = 7</text>
        <text x="56" y="160" opacity=".7">x = 4</text>
      </g>
      <path d="M60 226h60v9H60z" fill="#fff" />
    </>
  );
}

export function Office() {
  return (
    <>
      <Room wall="#dcecff" floor="#9db4d6" />
      <rect x="24" y="36" width="240" height="140" rx="8" fill="#fff" />
      <path d="M34 46h220v120H34z" fill="#8fd0ff" />
      <path
        d="M44 166v-60h36v60zM88 166V80h44v86zM142 166v-44h40v44zM192 166V94h50v72z"
        fill="#5b93d6"
      />
      <Windows x={96} y={92} count={2} step={16} color="#fff3b8" width={9} height={12} />
      <Windows x={96} y={116} count={2} step={16} color="#fff3b8" width={9} height={12} />
      <Windows x={202} y={106} count={2} step={18} color="#fff3b8" width={10} height={12} />
      <path d="M144 46v120" stroke="#fff" strokeWidth="8" />
      <rect x="400" y="36" width="210" height="110" rx="10" fill="#fff" />
      <path
        d="M420 126l42-34 36 18 50-46 40 22"
        stroke="#1668e3"
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M0 296h640v22H0z" fill="#a8673a" />
      <path d="M0 318h640v42H0z" fill="#8a5230" />
      <rect x="270" y="212" width="112" height="72" rx="8" fill="#16294d" />
      <path d="M278 220h96v54h-96z" fill="#7ee7ff" />
      <path d="M256 284h140v12H256z" fill="#dfe7f2" />
      <path d="M560 296v-34h36v34z" fill="#ff7a59" />
      <path d="M596 270q16 0 16 9t-16 9" stroke="#ff7a59" strokeWidth="6" fill="none" />
    </>
  );
}

export function Kitchen() {
  return (
    <>
      <Room wall="#fff3d6" floor="#e2a56b" />
      <path d="M0 40h640v10H0z" fill="#f6d9a0" />
      <rect x="24" y="60" width="150" height="90" rx="10" fill="#37b7a0" />
      <path d="M99 66v78" stroke="#1d8a78" strokeWidth="5" />
      <circle cx="88" cy="106" r="5" fill="#fff" />
      <circle cx="110" cy="106" r="5" fill="#fff" />
      <rect x="250" y="62" width="130" height="106" rx="8" fill="#fff" />
      <path d="M260 72h110v86H260z" fill="#9edcff" />
      <path d="M315 72v86M260 115h110" stroke="#fff" strokeWidth="7" />
      <path d="M470 50h110l26 70H444z" fill="#8fa3c2" />
      <path d="M0 236h640v16H0z" fill="#fff" />
      <path d="M0 252h640v108H0z" fill="#37b7a0" />
      <path d="M446 252h162v108H446z" fill="#dfe7f2" />
      <rect x="466" y="282" width="122" height="60" rx="8" fill="#16294d" />
      <path d="M474 290h106v44H474z" fill="#ffb020" />
      <path d="M480 236v-44h94v44z" fill="#ff5f5f" />
      <path d="M470 198h114v-10H470z" fill="#c93d3d" />
      <path
        d="M508 178q-10-12 0-24t0-24M544 178q-10-12 0-24t0-24"
        stroke="#fff"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M40 236q-12-40 34-40t34 40z" fill="#fff" />
      <circle cx="60" cy="192" r="16" fill="#ff5f5f" />
      <circle cx="90" cy="188" r="17" fill="#37c77f" />
    </>
  );
}

export function Library() {
  return (
    <>
      <Room wall="#f3dfc0" floor="#a8673a" />
      {[30, 104, 178].map((y, row) => (
        <BookShelf key={y} y={y} row={row} />
      ))}
      <path d="M8 24h14v248H8zM618 24h14v248h-14z" fill="#7a4a28" />
      <path
        d="M236 300h170v-12H236zM252 300v60M390 300v60"
        fill="#5d3519"
        stroke="#5d3519"
        strokeWidth="8"
      />
      <path d="M320 288q-26-16-54-6v-34q28-10 54 6 26-16 54-6v34q-28-10-54 6z" fill="#fff" />
      <path d="M320 254v34" stroke="#b9c6dd" strokeWidth="4" />
    </>
  );
}
