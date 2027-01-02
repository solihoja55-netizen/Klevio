# Klevio

Klevio — bepul ta'lim platformasi. Foydalanuvchi kursni o'zi tanlaydi, dars va testlardan o'tadi, olmos yig'adi va reytingda qatnashadi.
Bu Full Stack diplom ishi. Muddat: 7 hafta. Hozir faqat **1-bosqich** qilinadi.

## Qanday ishlash kerak

- Foydalanuvchi bilan ruscha, oddiy tilda gaplash. U Junior dasturchi va kodni himoyada o'zi tushuntiradi.
- Bir vaqtda bitta kichik qism qil. Avval qisqa reja ko'rsat, keyin kod yoz.
- Har bir qismdan keyin: ishga tushirib tekshir va nima qilganingni hamda nima uchunligini oddiy so'zlar bilan qisqa tushuntir (ko'pi bilan 5 band). O'quv savollari va topshiriq berma.
- 2–6-bosqich funksiyalarini foydalanuvchi so'ramaguncha qo'shma.
- Yangi kutubxona qo'shishdan oldin sababini ayt va rozilik so'ra.
- Commit va push'ni faqat foydalanuvchi so'raganda qil. Har bir funksiya alohida branch'da: `feature/auth`. Commit namunasi: `feat: add user login`.

## Texnologiyalar

- Til: JavaScript (TypeScript emas)
- Frontend: Next.js (App Router), React, CSS Modules. Hosting: Vercel
- Backend: Node.js, Express, Mongoose, Zod. Hosting: Render, Railway yoki o'xshashi
- Baza: MongoDB Atlas
- Bot: Telegraf, Express ichida, webhook orqali (6-hafta)
- Interfeys tillari: 24 ta, ro'yxati `frontend/src/lib/locales.js` da. Asosiylari: rus, o'zbek (lotin), ingliz. Matnlarni komponentlarga sochma, `frontend/src/locales/<kod>.json` fayllarida saqla. Admin paneli matnlari alohida: `locales/admin/<kod>.json` (faqat ru, uz, en)

## Papkalar

```
klevio/
├── CLAUDE.md
├── README.md
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── content/               # tayyor darslar: english-a0.json … english-c1.json, spanish-a0.json … spanish-c1.json, french-a0.json … french-c1.json. german-… va russian-… ham shu yerda. courses/ — oddiy kurslar: arithmetic.json. chess-a0.json — shaxmat kursi (40 dars, 5 bo'lim). chess-puzzles.csv — 4000 ta shaxmat masalasi (Lichess, CC0). translations/ — tarjimalar: english-a0.uz.json
│   ├── src/
│   │   ├── server.js          # serverni ishga tushirish
│   │   ├── app.js             # Express sozlamalari
│   │   ├── config/            # env, baza ulanishi, mukofot va xat qoidalari. practice.js — «Ещё задачи»: mavzular va mukofot. achievements.js — yutuqlar. leagues.js — haftalik ligalar. chess.js — shaxmat: reyting, mukofotlar, mavzular
│   │   ├── models/            # Mongoose modellari
│   │   ├── routes/            # faqat yo'llar
│   │   ├── controllers/       # so'rov va javob
│   │   ├── services/          # butun biznes-logika
│   │   ├── middleware/        # auth, rol, validate, limit, til (setLocale), xatolar
│   │   ├── validators/        # Zod sxemalari
│   │   ├── utils/             # practice/ — masala generatorlari (arifmetika, algebra, geometriya, fizika)
│   │   ├── bot/               # Telegraf (6-hafta)
│   │   └── scripts/           # seed, superAdmin yaratish, importLessons (tayyor darslarni yuklash), updateLessons (bor kursni faylga moslash), importTranslations (ularning tarjimasi), deleteUnconfirmed (pochtasi tasdiqlanmagan bo'sh akkauntlar), fillWordDecks (oldin o'tilgan darslar so'zlarini takrorlashga qo'shish), grantAchievements (eski o'quvchilarga yutuqlar, olmossiz), closeLeagues (o'tgan hafta ligalarini yakunlash), importPuzzles (shaxmat masalalarini yuklash), checkChessLessons (shaxmat kursidagi har bir pozitsiya va yurishni tekshirish)
│   │   ├── emails/            # xatlar matni, har bir til uchun bitta fayl: ru.json, uz.json…
│   └── tests/
└── frontend/
    ├── .env.example
    ├── package.json
    ├── next.config.mjs        # Next.js sozlamalari
    ├── scripts/checkLocales.js # npm run check-locales: lug'atlarni tekshirish
    ├── public/                # rasmlar, avatarlar
    └── src/
        ├── app/
        │   ├── api/v1/[...path]/route.js    # proksi: /api so'rovlarini backendga uzatadi, PROXY_SECRET shu yerda
        │   ├── not-found.js                 # 404
        │   ├── (site)/                      # mehmon uchun: sarlavha va footer
        │   │   ├── page.js                  # bosh sahifa, kirganlar uchun ham ochiq
        │   │   ├── login/page.js            # ?course=ID: kirgach kurs o'zi boshlanadi
        │   │   ├── register/page.js         # ?course=ID bo'lmasa, avval kurs tanlash so'raladi
        │   │   ├── forgot-password/page.js  # parolni tiklash: xat so'rash
        │   │   ├── reset-password/page.js   # ?token=: yangi parol
        │   │   ├── courses/page.js          # katalog: 10 bo'lim va qidiruv
        │   │   ├── categories/[slug]/page.js # bo'lim: kurslar yoki darajalar zinasi
        │   │   └── courses/[id]/page.js     # kurs va birinchi darslar
        │   ├── (cabinet)/                   # o'quvchi kabineti: menyu chapda, telefonda pastda
        │   │   ├── learn/page.js            # darslar zinasi
        │   │   ├── learn/chess/page.js      # «Шахматы»: reyting, tarix; ?tab=bot|online|friend|puzzles|daily
        │   │   ├── learn/chess/play/[code]/page.js # do'st bilan partiya: taklif va o'yin, havola ham shu
        │   │   ├── learn/…/page.js          # words, review, tasks, homework, achievements, league, top, shop, favorites, notes, profile
        │   │   ├── lessons/[id]/page.js     # dars
        │   │   ├── lessons/[id]/practice/page.js # «Ещё задачи»: masala trenajyori
        │   │   ├── tests/[id]/page.js       # test
        │   │   └── attempts/[id]/page.js    # natija va xatolar tahlili
        │   └── admin/                       # admin paneli: menyu chapda, telefonda tepada
        │       ├── page.js                  # umumiy ko'rinish: raqamlar va grafiklar
        │       ├── users/…/page.js          # o'quvchilar; [id] — kartochka, bloklash, olmos
        │       ├── submissions/page.js      # ishlarni tekshirish
        │       ├── courses/…/page.js        # kurslar; [id] — kurs va uning darslari
        │       ├── lessons/[id]/page.js     # dars muharriri: matn, bezak, so'zlar, rasmlar, doska, test, uy vazifasi, masalalar
        │       ├── categories/page.js
        │       ├── top/page.js
        │       ├── shop/page.js
        │       ├── reports/page.js          # CSV yuklab olish
        │       ├── team/page.js             # rollar, faqat superAdmin
        │       └── log/page.js              # jurnal, faqat superAdmin
        ├── components/
        │   ├── ui/            # Button, Input, Modal, Loader, EmptyState
        │   ├── layout/        # Header, AccountMenu (qahramon va ism kabinetga olib boradi), LocaleButton va LocaleDialog (interfeys tili), Footer, AdminSidebar
        │   ├── home/          # bosh sahifa bo'limlari
        │   ├── auth/          # kirish, ro'yxatdan o'tish va parolni tiklash formalari, EmailBanner («Подтвердите почту» yo'lagi)
        │   ├── chess/         # PlayBoard: yuriladigan taxta (bosish va sudrash, kursda ham, masalada ham, o'yinda ham shu), ChessPiece: o'z SVG donalarimiz, PromotionDialog
        │   ├── character/     # Character: 10 qahramon, holatlari va buyumlari. UserAvatar: ramka, fon, nishon bilan
        │   ├── admin/         # admin paneli sahifalari, ConfirmDialog, grafiklar
        │   ├── cabinet/       # kabinet menyusi va sahifalari. chess/ — «Шахматы» sahifasi: o'yin, masalalar, partiyalar tarixi, match/ — havola orqali do'st bilan partiya. review/ — so'zlarni takrorlash
        │   ├── achievements/  # yutuqlar: AchievementBadge (SVG nishon, rasmlari badgeIcons.js da), sahifa, profildagi eng yaxshilari, «Новое достижение!» xabari
        │   ├── league/        # haftalik liga: LeagueIcon (SVG), LeagueBadge (sarlavhada), LeagueView (sahifa), LeagueToggle (profilda)
        │   ├── streak/        # kunlar seriyasi: StreakBadge (sarlavhada), StreakCard (kabinetda)
        │   ├── top/           # Podium: kabinet va admin topi uchun umumiy
        │   ├── course/
        │   ├── lesson/        # CodeBlock, NoteEditor, AiChat, ChessBoard. chess/ — shaxmat darsi: StepLesson (sahifa), ChessSteps (qadamlar lentasi), WatchStep, PlayStep, QuizStep. practice/ — «Ещё задачи». trainer/ — tafakkur trenajyorlari (engine.js, matnlari texts.json da). calc/ — biznes kalkulyatori (CalcBlock.js, valyutalar currencies.json da). visual/ — bezakli dars (5 blok), scenes/ — 22 ta sahna, scenes/es/ va scenes/fr/ — ispancha va fransuzcha fonlar
        │   ├── test/          # Question, Lives, Timer
        │   └── profile/
        ├── hooks/
        ├── context/           # AuthContext, ThemeContext, LocaleContext (matnlar, sonlar, sanalar), LocaleChoiceContext (tilni almashtirish), CabinetContext (kurslar, tanlangan kurs, topshiriqlar), StreakContext (kunlar seriyasi)
        ├── lib/               # send.js: fetch, session.js: token, api.js: token bilan so'rov. locales.js: tillar ro'yxati, locale.js: tilga bog'liq hamma narsa, dictionary.js: lug'atni serverda yig'ish. alphabets.json: 5 ta tilning alifbosi. levels.js: til darajalari va qahramonlari. chess/ — o'yin qoidalari va kompyuter raqib
        ├── locales/           # har bir til uchun bitta fayl: ru.json, uz.json, en.json, es.json…; admin/ — admin paneli matnlari
        └── styles/
```

So'rov yo'li: `route → middleware → controller → service → model`. Controller ichida bazaga murojaat qilinmaydi.

## Rollar

- `user`: kurs tanlaydi, o'qiydi, test va vazifa topshiradi, olmos yig'adi va sarflaydi.
- `admin`: bo'lim, kurs, dars, test, vazifa va do'kon mahsulotlarini boshqaradi, vazifalarni tekshiradi, statistikani ko'radi.
- `superAdmin`: admin qila oladigan hamma narsa, admin tayinlash va Audit Log.

Ro'yxatdan o'tgan odam doim `user` bo'ladi. So'rovda kelgan `role` e'tiborga olinmaydi. `superAdmin` faqat `scripts/` orqali yaratiladi.

## Baza (kolleksiyalar)

| Kolleksiya | Maydonlar |
| --- | --- |
| users | name, email (unique), passwordHash, passwordChangedAt, emailUnconfirmedSince (yoki `null`), role, country, region, avatar, hero, diamonds { balance, earned }, favorites [courseId], favoriteLessons [lessonId], equipped { frame, background, badge, hat, eyes, neck }, streak { current, best, startedDay, lastDay, coveredDay, freezes, days, frozenDays, timeZone }, league (`bronze`), isLeagueHidden, block { reason, until, at, by }, achievementsSince (yoki `null`), solvedTasks (yoki `null`), lastSeenAt, theme, language, telegramId |
| activityDays | userId + day (unique, `2026-12-18`, UTC), seconds |
| refreshTokens | userId, tokenHash (unique), expiresAt (TTL indeks), revokedAt |
| emailCodes | userId (unique), codeHash, expiresAt, attempts, sentAt [Date] |
| passwordResets | userId, tokenHash (unique), expiresAt (TTL indeks) |
| categories | name, slug (unique), icon, order |
| courses | categoryId, title, description, icon, subject, track, level, status, country, flag, startPoints [{ label, lesson }] |
| lessons | courseId, title, content (Markdown), images, words [{ word, translation, picture }], visual (yoki `null`), chessPosition, practice [mavzu] (majburiy emas), steps [{ fen, goal, task, line [{ moves, reply }], hint, explanation }] (faqat shaxmatda), section (bo'lim nomi, majburiy emas), order, version, isArchived, importHash |
| tests | lessonId (unique), timeLimit (soniya), questions [{ text, fen (majburiy emas: savoldagi taxta), options, correct, explanation }] |
| testAttempts | userId, testId, lessonId, courseId, questions (nusxa, `isFree` ham), answers [{ questionId, option, square, isCorrect }], mistakes, lives, diamonds, diamondsAdded, status, startedAt, expiresAt, finishedAt |
| assignments | lessonId, title, description, maxScore |
| submissions | assignmentId + userId (unique), text, url, status, score, feedback, version |
| progress | userId + courseId (unique), completedLessons, startLesson (yoki `null`), startedAt, removedAt (yoki `null`) |
| wordCards | userId + courseId + word (unique), lessonId, stage (1–5), dueDay (`2026-12-31`, `null` — yodlangan), reviewedAt |
| reviewSessions | userId, courseId, questions [{ cardId, kind, text, picture, options, correct, answer }], isActive, learned, diamonds, startedAt (TTL indeks, 7 kun) |
| practiceSessions | userId + lessonId (unique), level (1–3), row, taskId, task (javobi bilan), last (oxirgi javob natijasi) |
| practiceAnswers | userId + day + number (unique), courseId, at (TTL indeks, 7 kun): har bir to'g'ri yechilgan masala |
| achievements | userId + key (unique, `lessons-10`), at, diamonds (0 — eski xizmatlar uchun), seenAt (`null` — hali ko'rsatilmagan) |
| leagueGroups | week + league + number (unique), week — dushanba sanasi (`2026-12-28`), count, closedAt (`null` — hafta hali hisoblanmagan) |
| leagueMembers | userId + week (unique), groupId, joinedAt, result (`up \| stay \| down \| hidden`, hafta tugaguncha `null`), place, points, reward, newLeague |
| chessPuzzles | _id (Lichess raqami), fen, moves (birinchisi raqibniki), rating, themes, isDaily |
| chessProfiles | userId (unique), rating, best, tried, solved, games, wins, friendGames, friendWins, matchAt, bestLevel, day, solvedToday, paidWinsToday, puzzleId, played, last (oxirgi yurish natijasi) |
| chessStepSessions | userId + lessonId (unique), step, fen, moves, mistakes, isDone, last (oxirgi to'g'ri yurish javobi) |
| chessAttempts | userId + puzzleId (unique), isSolved, rating, at |
| chessGames | userId + gameId (unique), level (1–5, odam bilan `null`), opponentId (kompyuter bilan `null`), color, moves, outcome (`win \| loss \| draw`), reason, diamonds, at |
| chessMatches | code (unique, havolada ham shu), creatorId, side, time (`none \| 10 \| 5 \| 3+2`), status (`waiting \| active \| finished`), inviteUntil, players { w, b }, moves, turnAt, clocks { w, b }, seenAt { w, b }, drawBy, drawMoves { w, b }, result { reason, loser }, finishedAt, rematchBy, nextCode, version, deleteAt (TTL indeks) |
| notes | userId + lessonId (unique), text |
| aiMessages | userId, lessonId, question, answer, createdAt |
| diamondTransactions | userId, amount, reason (daily, test, puzzle, trainer, quest, courseQuest, questBonus, streak, streakFreeze, purchase, admin, review, practice, achievement, league, chess, chessWin), sourceId, comment, key (unique) |
| studyEvents | userId, courseId, categoryId, lessonId, at, isNew, isControl, words, questions, correct, mistakes, row, diamonds |
| questSets | userId + courseId (kun topshiriqlarida `null`) + day (unique, o'quvchi soati bo'yicha), startsAt, endsAt, quests [{ template, kind, text, difficulty, target, reward, courseId, categoryId, knownCategories, rewardedAt }], bonus, bonusAt |
| trainerRecords | userId + trainer (unique), best, day (`2026-12-25`, UTC), plays, records (shu kungi mukofotlar soni) |
| trainerSessions | userId, trainer, startedAt (TTL indeks, 1 soat), used |
| shopItems | type (frame, background, badge, hat, eyes, neck), name, image (https havola yoki `frame-gold` kabi kod), price, isActive, soldCount |
| purchases | userId + itemId (unique), price, createdAt |
| auditLogs | adminId, action, target { type, id, name }, fields, details, createdAt |

`courses`, `lessons`, `tests` va `assignments` da `translations` maydoni ham bor: `{ uz: { title, content, …, isOutdated } }`. `testAttempts.questions` da ham savolning tarjimasi nusxalanadi.

Qiymatlar: qahramon (`hero`) `book | calc | queen | robot | flask | atom | bulb | globe | pig | paint`, odatda `book`; kurs `soon | published | hidden`; daraja — `track` bor kurslarda `A0 | A1 | A2 | B1 | B2 | C1`, qolganlarida `beginner | intermediate | advanced`; vazifa `submitted | returned | graded`; urinish `active | passed | failed`.

O'quvchilari bor kurs o'chirilmaydi, faqat yashiriladi.

Kurs qoidalari:

- `track` — kurs yo'nalishi: `en | es | fr | de | ru | chess`. Oddiy kurslarda `null`.
- `track + level` juftligi takrorlanmaydi. `track` yo'q kurslarga bu qoida tegishli emas.
- `subject` — bo'lim ichidagi fan (masalan, «Физика»), majburiy emas. Bo'lim sahifasida avval fanlar kartochkalari chiqadi, fan `?subject=` orqali ochiladi. Fanlar tartibi va belgilari: `frontend/src/lib/subjects.json`. Fan ichida kurslar yaratilgan tartibda turadi (`createdAt`). Bor kurslarga `scripts/setSubjects.js` yozadi.
- `country` va `flag` faqat tillarda bor, `chess` da `null`. Ularni `track` bo'yicha backend qo'yadi.
- Kursni `published` qilish uchun: tavsif, kamida bitta dars, birinchi darsda matn va test (`readinessService.js`). `published` kursdan bularni olib tashlab bo'lmaydi.
- Dars muharriri darsni, testni va vazifalarni bitta so'rovda saqlaydi. `lessons.version` har o'zgarishda oshadi: dars boshqa joyda o'zgargan bo'lsa, 409 `LESSON_CHANGED`. Saqlanmagan o'zgarishlar brauzerda turadi (`lib/lessonDraft.js`).
- `lessons.visual` — dars sahifasining bezagi (namuna: `design/lesson.html`): `scene`, `hero`, `friend`, `bubble`, `lead`, `rule`, `note`, `examples`, `reading` (majburiy emas, bo'lmasa o'qish bloki chiqmaydi). `null` bo'lsa, dars oddiy matn ko'rinishida chiqadi. Sahnalar ro'yxati ikki joyda va bir xil bo'lishi kerak: `utils/visualOptions.js` va frontend'dagi `components/lesson/scenes/index.js`. Muharrir so'rovida `visual` kelmasa, bezak o'zgarmaydi; uni faqat `visual: null` olib tashlaydi.
- Til kursining o'z fonlari bo'lishi mumkin: sahna nomi o'sha, rasm esa kurs `track` i bo'yicha tanlanadi (`TRACK_SCENES`, `scenes/index.js`). Hozir `es` va `fr` bor (15 tadan, namuna: `design/lesson-spain.html`, `design/lesson-france.html`). Til papkasida yo'q sahna umumiy ro'yxatdan olinadi. Yangi til uchun `scenes/de/` kabi papka va `TRACK_SCENES` ga bitta qator kifoya, baza va server o'zgarmaydi.
- O'quvchi uchun shaxmat — darajasiz bitta kurs: `track: chess`, `level: A0` (`onlyStudentCourses`, `courseService.js`). Boshqa shaxmat darajalari bazada qoladi, ularni faqat admin ko'radi.
- «Шахматы» punkti (`/learn/chess`, `ChessRoom.js`) menyuda faqat shaxmat kursi tanlanganda ko'rinadi (`CabinetNav.js`). Sahifaning o'zi havola orqali har qanday kursda ochiladi, tanlangan kurs almashmaydi. Do'st bilan partiyada o'quvchining yurishi bo'lsa yoki raqib revanshga chaqirsa, kabinetda har qanday kursda plashka chiqadi (`MatchBanner.js`). Shaxmat kursida «Учёба» da faqat darslar. Tugamagan partiya `sessionStorage` da turadi (`hooks/useChessGame.js`), sahifa almashganda yo'qolmaydi.
- Kompyuter raqib — o'zimizning minimaks (`lib/chess/bot.js`), Web Worker da ishlaydi, server yurish hisoblamaydi. 5 ta daraja: `BOTS`, tartibini o'zgartirma: bazada `level` raqami yoziladi, soni `CHESS_WIN_REWARDS` ga teng bo'lsin. Stockfish olinmagan: GPL. Partiyada 3 ta maslahat.
- Tugagan partiyani sayt serverga yuboradi, server yurishlarni qayta o'ynab, natijani o'zi aniqlaydi (`chessGameService.js`). Kompyuter yurishlari brauzerdan kelgani uchun ularni tekshirib bo'lmaydi, aldashdan kunlik chegara saqlaydi: mot uchun olmos kuniga 3 marta. Oxirgi 20 partiya saqlanadi. Bitta ekrandagi ikki kishilik o'yin saqlanmaydi va olmos bermaydi.
- Do'st bilan partiya (`chessMatchService.js`, qoidalari bazasiz `utils/chessMatch.js` da, sonlar `config/chess.js` da `MATCH_…`): yurish, soat va natijani faqat server hisoblaydi, har bir o'zgarish bitta tranzaksiyada. Chat va xabar yo'q va qo'shilmaydi: saytda bolalar bor. Raqibda faqat ism, avatar va shaxmat reytingi ko'rinadi (`showPlayer`).
- Aloqa — so'rov yuborish (`hooks/useMatch.js`): soatli partiyada har soniyada, soatsizda 2 soniyada, uzoq kutganda va fonda kamroq. WebSocket olinmagan: brauzer so'rovlari Vercel proksisidan o'tadi, u WebSocket'ni o'tkazmaydi. `version` o'zgarmagan bo'lsa, javob qisqa. Limiti alohida: `matchLimiter`, 15 daqiqada 2500, umumiy 300 ga kirmaydi.
- Yurish javobsiz qolsa, sayt uni qayta yuboradi. Bu POST uchun yagona istisno: `played` tufayli server bitta yurishni ikki marta qilmaydi.
- Soat birinchi ikki yurishdan keyin yuradi, har yurishning birinchi soniyasi bepul (`MATCH_FREE_MS`). Vaqt tugaganini keyingi so'rov aniqlaydi, cron kerak emas. Raqibda faqat shoh qolgan bo'lsa, bu durang. Raqib 3 daqiqa yo'q bo'lsa (soatsizda 24 soat yurmasa), g'alabani olsa bo'ladi.
- Odam bilan partiya uchun olmos, reyting, seriya, liga, topshiriq va yutuq yo'q: ikkinchi akkaunt bilan aldash mumkin bo'lardi. Faqat `friendGames` va `friendWins`. Liga `chessGames` da `opponentId: null` ni sanaydi.
- Taklif 24 soat yashaydi, ochiq taklif ko'pi bilan 10 ta, boshlangan partiya 20 ta. Taklif havolasidan kelgan mehmon kurs tanlamasdan ro'yxatdan o'tadi va partiyaga qaytadi (`isMatchPath`, `lib/safePath.js`).
- Shaxmat masalalari (`chessPuzzleService.js`): reyting Elo bo'yicha (`utils/chessRating.js`), 800 dan boshlanadi, masala shu reytingga yaqin tanlanadi va takrorlanmaydi. Har bir yurishni server tekshiradi, yechim faqat oxirida boradi. Birinchi xato masalani tugatadi. Boshqa mot ham to'g'ri. `played` — taxtadagi yurishlar soni, takroriy so'rov `last` dagi javobni oladi.
- Har 5 ta yechilgan shaxmat masalasi: 3 olmos (kuniga 3 marta) va seriya kuni. `chess` topshirig'i faqat masala yechib ko'rgan yoki shaxmat kursi bor o'quvchiga beriladi. Hamma sonlar `config/chess.js` da.
- `npm run import-puzzles`: masalalarni `content/chess-puzzles.csv` dan yuklaydi, `--yes` siz faqat reja, hech narsani o'chirmaydi. Masalalar yuklanmagan bo'lsa, sayt ishlaydi, faqat masalalar va kun masalasi ko'rinmaydi. Yangi mavzu qo'shilsa: `CHESS_THEMES` va hamma lug'atda `chess.themes`.
- Shaxmat kursi (`content/chess-a0.json`) — oddiy kurs: progress, olmos, seriya, topshiriqlar va so'z takrorlash o'zi ishlaydi. Yangisi — dars kichik qadamlar lentasi (`lessons.steps`, `chessStepService.js`, qoidalari bazasiz `utils/chessSteps.js` da). `line` — navbatma-navbat yurishlar: `moves` — hamma to'g'ri yurishlar, `reply` — raqib javobi (oxirgisida yo'q). `goal` — maqsad turi (`STEP_GOALS`), fayl yuklanayotganda shu bo'yicha tekshiriladi: yurish qoidaga mosmi, mot haqiqatan motmi. Xatosi bor fayl yuklanmaydi.
- Qadam turi `kind` da: `watch` («Смотри»: taxta `moves` yurishlarini o'zi ko'rsatadi yoki `show` maydonidagi dona yura oladigan kataklarni), `quiz` («Проверь себя»: `options` + `correct` yoki taxtadagi `squares`; `from` bo'lsa, `squares` shu donaning hamma yurishlari), `kind` yo'q — «Теперь ты» (yurish topshirig'i). `marks` — doiradagi kataklar. `goal` li qadam maydonlari tartibini o'zgartirma: `importHash` shunga bog'liq.
- Shaxmat darsida `visual: null`: nazariya kartochkasi yo'q, hammasini qadamlar tushuntiradi (`StepLesson.js`). Matn 8–14 yoshli bolalar uchun: qisqa gap, bitta qadamda bitta fikr, «ты» bilan. 1–17-darslarda shaxmat yozuvi (Кf3) yo'q. Testda 5 ta savol, nazoratda 8 ta, yakuniyda 15 ta (hamma bo'limlardan); variantlar katak nomi bo'lsa (`e5`), javob taxtada bosiladi (`Question.js`). Buni `npm run check-chess-lessons` tekshiradi, «мат» va «пат» so'zlari taxtaga mosligini ham.
- Nazorat va yakuniy darsda yordam yo'q: `watch`, `quiz` va `marks` yozilmaydi, `hint` brauzerga bormaydi (3-xatodan keyin to'g'ri yurish baribir ko'rsatiladi). Testdagi taxta savolida doirachalar ham yo'q (`isFree`, `attemptService.js`): o'quvchi 64 katakdan istaganini tanlaydi va «Проверить» ni bosadi. Shuning uchun to'g'ri katak taxtada yagona bo'lishi shart.
- Yurishni faqat server tekshiradi, to'g'ri yurish va tushuntirish brauzerga oldindan bormaydi: `steps` o'quvchi javobida yo'q, faqat `board { total, isDone }`. `mate` da oxirgi yurishda istalgan mot to'g'ri. Xato hech narsani olmaydi, 3-xatodan keyin to'g'ri yurish yoki javob ko'rsatiladi (`CHESS_STEP_MISTAKES`), dona yurmaydigan katakni bosish ham xato. Dars fayli o'zgarib, qadam mos kelmay qolsa, o'quvchi birinchi qadamdan boshlaydi, ochilgan test ochiq qoladi. Qaysi topshiriqda to'xtagani bazada, takroriy so'rov `last` dagi javobni oladi.
- Dars testi taxta topshiriqlaridan keyin ochiladi: 409 `CHESS_STEPS_FIRST`. O'tilgan dars testini ularsiz ham qayta topshirsa bo'ladi.
- `lessons.section` — bo'lim nomi: `startPoints` bo'sh bo'lsa, darslar yo'li shu bo'yicha bo'linadi (`lib/sections.js`). Shaxmat kursiga `startPoints` yozma: «С какого класса начать?» chiqib qoladi.
- Admin muharriri `steps` va `section` ni ko'rsatmaydi va o'zgartirmaydi, savoldagi `fen` ni saqlab qoladi. Ularni fayl orqali o'zgartir: `npm run check-chess-lessons`, keyin `npm run update-lessons -- chess-a0` (`--yes` siz faqat reja).
- `npm run import-lessons -- english-a1` (yoki `english-all`) darslarni `backend/content` dan yuklaydi: avval butun fayl o'sha Zod sxemalari bilan tekshiriladi, keyin hammasi bitta tranzaksiyada yoziladi. Kursda bitta bo'lsa ham dars bor bo'lsa, hech narsa o'zgarmaydi. Kurs holati o'zgarmaydi, tavsif faqat bo'sh bo'lsa yoziladi. `spanish-all`, `french-all`, `german-all` va `russian-all` ham bor: guruh faqat hozir bor fayllarni yuklaydi, fayl bo'lmasa, skript buni yozadi va bazaga ulanmaydi.
- `npm run update-lessons -- english-a0` darslari bor kursni faylga moslaydi (`lessonUpdateService.js`). `--yes` bo'lmasa, faqat reja chiqadi. `--yes` bilan har bir kurs bitta tranzaksiyada yoziladi. Dars nomi bo'yicha topiladi, `_id` o'zgarmaydi. Faylda yo'q dars: hech kim ishlatmagan bo'lsa o'chadi, aks holda `isArchived: true`. Admin o'zgartirgan dars (`importHash` mos emas) `--force` siz qayta yozilmaydi.
- `--by-order` darslarni nomi emas, raqami bo'yicha moslaydi, soni teng bo'lishi shart. `--append` ham raqam bo'yicha moslaydi va fayldagi ortiqcha darslarni kurs oxiriga qo'shadi (30 dan 60 ga o'sganda). Faylda dars kamroq bo'lsa, kurs o'zgarmaydi.
- Oddiy kurs fayli: `content/courses/<nom>.json`, `course: { category, title, description }`. Kurs bo'lim `slug` i va nomi bo'yicha topiladi (`findFileCourse`), yangisi yaratilmaydi. Import va update buyruqlari: `arithmetic`, `math-all` (bo'lim `slug` i + `-all`), `courses-all`. Yangi faylni ro'yxatga yozish shart emas.
- `visual.figure` — matematika darsining rasmi, majburiy emas: `type` va shu turning maydonlari (`lessonFigureValidator.js`, uni `LessonFigure.js` chizadi).
- `track` yo'q kurs darsi (`GeneralBlocks.js`, namuna: `design/lesson-math.html`): qoida, rasm va ochiq tushuntirish, misollar, «Термины», o'qish. Ovoz yo'q.
- Arxivdagi darsni o'quvchi ko'rmaydi va u foizda sanalmaydi, lekin olmos, urinish va eslatmalar bazada qoladi. O'quvchi uchun dars so'ralganda doim `notArchived()` qo'shiladi (`models/Lesson.js`).
- `visual.trainers` — darsdagi trenajyorlar, ko'pi bilan 2 ta, masalan `['schulte']`. Majburiy emas, tushuntirishdan keyin chiqadi.
- `visual.calculator` — «Biznes va moliya» darsidagi kalkulyator, majburiy emas: `title`, `fields` (1–6 ta: `key`, `label`, `value`, `kind`: `money | percent | number`, `step`, `min`, `max`), `results` (1–8 ta: `label`, `expr`, `format`, `big`, `tone`, `when`), `bar`, `note`. Trenajyordan keyin chiqadi (`CalcBlock.js`), `lessonCalcValidator.js` tekshiradi. Formulalar `eval` siz hisoblanadi: `calcExpr.js` ikki joyda (`backend/src/utils` va `frontend/src/lib`) va bir xil bo'lishi kerak.
- Kalkulyator valyutasi brauzerda saqlanadi: `localStorage`, kalit `klevio-currency`, odatda `UZS`. Darsda pul (`value`, `min`, `max`) so'mda yoziladi. Boshqa valyutada misol sonlari yaxlitlanadi, bu almashuv kursi emas.
- `visual.letters` — darsdagi harflar ro'yxati, majburiy emas. Qoidadan keyin «Буквы урока» bloki chiqadi, harf 20 tadan ko'p bo'lsa — «Весь алфавит».
- A0–C1 kodlari faqat bazada va admin panelida. O'quvchiga «Испанский · Я новичок» ko'rinadi: kurs nomini `getName` (`lib/locale.js`), dars nomini `getStudentTitle` (`utils/translations.js`) almashtiradi. Daraja nomlari lug'atda: `category.languageLevels`. Istisno: yo'ldagi keyingi bo'lim sarlavhasida kod ko'rinadi («Раздел 2 · A1 — …»).
- Til kursida oxirgi darsdan keyin shu tilning keyingi darajasi chiqadi (`NextSection.js`, `useNextLevel.js`), kurs sahifasida ham, `/learn` da ham. Oxirgi dars o'tilmaguncha u qulflangan. «Продолжить» keyingi darajani oddiy `enroll` bilan boshlaydi, progress har bir darajada alohida. Qulf faqat ko'rinishda: `LevelPicker` orqali istalgan darajadan boshlash mumkin. Darslar soni kodda yozilmaydi.
- Ovoz (`lib/speech.js`, `hooks/useSpeech.js`) brauzerning `speechSynthesis` i orqali ishlaydi va sahifadan chiqqanda to'xtaydi. Chet tilidagi matn `lang` bilan belgilanadi (`lib/language.js`).
- `hidden` kursni faqat admin va superAdmin ko'radi.
- Dars faqat kurs `published` bo'lganda va foydalanuvchi uni boshlaganda ochiladi.
- Darslar tartib bilan ochiladi: eng uzoq o'tilgan darsgacha hammasi va undan keyingi bittasi ochiq, qolganlari 403 `LESSON_LOCKED` (`findOpenLessons`). Shuning uchun oldinga qo'shilgan yangi dars yo'lni yopmaydi. Ochiq darslar ro'yxati progressda: `openLessonIds`. Dars, test, eslatma, sevimli va uy vazifasi shu tekshiruvdan o'tadi (`getLessonForStudent`).
- `courses.startPoints` — «С какого класса начать?»: sinf nomi va dars raqami (1 dan, o'quvchi ko'rgandek). Admin kurs sahifasida o'zgartiradi, matematika kurslariga `scripts/setStartPoints.js` yozadi (`--yes` siz faqat reja). Tanlov `progress.startLesson` da dars `_id` si bo'lib turadi: undan oldingi darslar ochiq, lekin o'tilmagan, keyingi dars — tanlangani. Faqat bir marta va bitta ham dars o'tilmaganda tanlanadi (`canChooseStart`), aks holda 409 `START_ALREADY_CHOSEN`. Mehmon tanlovi kirish sahifasiga `?start=` orqali o'tadi. Shu ro'yxat bo'yicha darslar bo'limlarga bo'linadi: «Раздел 4 · 10 класс» (`lib/sections.js`, `LessonSections.js`), `/learn` da ham, kurs sahifasida ham. Joriy dars bo'limi ochiq, qolganlari yig'ilgan. Tepada qisqa o'tish qatori: 7 · 8 · 9 · 10 · 11. `startPoints` bo'sh bo'lsa, bitta ro'yxat.
- O'quvchi kursni «Мои курсы» dan olib tashlashi mumkin: `progress.removedAt` yoziladi, progress va olmoslar o'chmaydi. Bunday kurs o'quvchi uchun boshlanmagan hisoblanadi (`COURSE_NOT_STARTED`), `enroll` uni progressi bilan qaytaradi. Admin kartochkada uni ko'radi.
- Bo'limlar rangi (`LessonSections.js`) qahramonlar palitrasidan olinadi, tartib raqami bo'yicha.
- Tanlangan kurs brauzerda saqlanadi (`lib/currentCourse.js`), progress esa bazada, har bir kursda alohida.
- `GET /categories` har bir bo'limda `courseCount` ni qaytaradi, `hidden` kurslar sanalmaydi. `GET /courses/:id` kursning bo'limini ham qaytaradi: `category { name, slug }`.
- Progress foizini backend kursda hozir bor darslar bo'yicha hisoblaydi (0–100), bazada saqlanmaydi.
- Eslatmani faqat muallifi ko'radi. Bo'sh matn eslatmani o'chiradi.
- `soon` kurs katalogda «Скоро» belgisi bilan ko'rinadi, lekin uni boshlab bo'lmaydi. Faqat `published` kurs boshlanadi.

Vazifa, do'kon va boshqaruv qoidalari:

- Davlat va viloyat kod bilan saqlanadi (`UZ`, `samarkand`), ro'yxat `utils/locations.js` da. Viloyatlar hozircha faqat O'zbekistonda.
- `submissions.version` har o'zgarishda oshadi. Admin bahoni shu `version` bilan yuboradi; ish o'zgargan bo'lsa, 409.
- Uy vazifasi dars o'tilgandan keyin ochiladi: testi bor darsda test topshirilgach, testsiz darsda «Урок пройден» belgisidan keyin. Yopiq vazifaning faqat nomi qaytadi, topshirishga urinish — 403 `ASSIGNMENT_LOCKED`.
- `graded` ishni o'quvchi o'zgartira olmaydi. Topshirilgan ishi bor vazifa va uning darsi o'chirilmaydi.
- Sotib olingan mahsulot o'chirilmaydi va turi o'zgarmaydi, faqat `isActive: false` qilinadi.
- Reytingga faqat `user` roli va 0 dan ko'p olmosi borlar kiradi. Olmos teng bo'lsa, o'rin ham teng.
- Bloklash: sabab va muddat (1, 7, 30 kun yoki doimiy) majburiy. Barcha refresh-tokenlar o'chadi, access-token esa har so'rovda tekshiriladi, shuning uchun bloklash darhol ishlaydi. Muddat o'tsa, o'zi tugaydi. Admin faqat `user` ni, superAdmin `admin` ni ham bloklaydi. superAdmin'ni hech kim bloklay olmaydi.
- O'quvchi email'ini faqat superAdmin ko'radi.
- Olmosni qo'lda faqat superAdmin o'zgartiradi: sabab majburiy, o'quvchi uni tarixda ko'radi. `earned` va topdagi o'rin o'zgarmaydi. `requestId` takroriy so'rovdan saqlaydi.
- Umumiy ko'rinish, top va hisobotlar faqat bazadagi yozuvlardan hisoblanadi va faqat `user` larni sanaydi. Hisoblanmaydigan narsa ko'rsatilmaydi.
- Kirgandan keyin: odam boshqa sahifadan kelgan bo'lsa, o'sha sahifaga qaytadi (`?next=`), aks holda `user` `/learn` ga, admin va superAdmin `/admin` ga o'tadi (`getHome`, `lib/safePath.js`). Bosh sahifadan avtomatik o'tish yo'q.
- Onlayn va saytdagi vaqt (`activityService.js`): ochiq va ko'rinib turgan sahifa daqiqada bir marta signal yuboradi, fonda yubormaydi. Vaqtni faqat server hisoblaydi: oldingi signaldan beri o'tgan vaqt qo'shiladi, ko'pi bilan 90 soniya. Oldingi signal hamma vkladkalar uchun bitta (`lastSeenAt`), shuning uchun ikkita vkladka vaqtni ikki baravar qilmaydi. Onlayn — oxirgi signal 2 daqiqadan kam oldin kelgan.
- `lastSeenAt` va saytdagi vaqtni faqat admin va superAdmin ko'radi, `/users/me` da ham qaytmaydi. Umumiy ko'rinishdagi «Занимались сегодня» esa tashrifni emas, o'qish amallarini sanaydi.
- Yangi do'kon buyumi faqat saytda rasmi bor kodlardan tanlanadi (`components/admin/shopDrawings.js`).
- Admin o'zgartiradigan har bir amal `audited(...)` orqali bajariladi: amal va jurnal bitta tranzaksiyada. Jurnalga maydon nomlari yoziladi, qiymatlari emas.

## Olmos va jonlar

| Xato | Jon | Olmos |
| --- | --- | --- |
| 0 | 3 | 5 |
| 1 | 2 | 4 |
| 2 | 1 | 3 |
| 3 | 0 | 0, test topshirilmadi |

- Qayta topshirganda faqat eng yaxshi natijadan farqi qo'shiladi. Bitta testdan ko'pi bilan 5 olmos.
- Kunlik mukofot: kuniga bir marta 3 olmos. Kun 00:00 UTC da boshlanadi.
- Kun topshiriqlari (`questService.js`): har kuni 3 ta, 64 ta shablondan (`utils/questTemplates.js`) server tanlaydi va `questSets` ga yozadi. Sahifa yangilansa, ular o'zgarmaydi. Bajarib bo'lmaydigan topshiriq berilmaydi, oxirgi 3 kundagisi boshqasi bo'lsa takrorlanmaydi. Qiyinligi haftada topshirilgan testlar soniga bog'liq.
- Kunlar seriyasi (`streakService.js`, qoidalari `utils/streak.js` da, bazasiz): kun `studyEvents` ga yozuv tushganda o'sha tranzaksiyada sanaladi, bitta sana bir marta. Kun o'quvchining oxirgi soat mintaqasi bo'yicha (`streak.timeZone`, uni `GET /users/me/streak` yozadi). Seriya faqat `users.streak` da, boshqa joyda qayta hisoblanmaydi, `streak` topshirig'i ham shundan oladi. Eski o'quvchilarda 0 dan boshlanadi.
- O'tkazib yuborilgan har bir kunga bitta muzlatish o'zi sarflanadi, yetmasa seriya 0. Muzlatilgan kun seriyani saqlaydi, lekin oshirmaydi. Seriyani orqaga qaytarib sotib olib bo'lmaydi. Ko'rish (`GET`) o'tkazib yuborilgan kunlarni faqat hisoblaydi, bazaga ularni keyingi mashg'ulot yoki xarid yozadi.
- Muzlatish narxi va soni, 7, 30 va 100 kun mukofotlari faqat `config/streak.js` da. Mukofot o'zi beriladi, bir seriyada bir marta (`key` da seriya boshlangan sana bor).
- Topshiriq mukofoti, bonus, kurs kvesti mukofoti va daraja chegaralari faqat `config/quests.js` da. Mukofot o'zi beriladi, «olish» so'rovi yo'q.
- Topshiriq jarayoni `studyEvents` dan hisoblanadi: uni server test topshirilganda yoki dars o'tilganda o'sha tranzaksiyada yozadi. Bitta testni bir kunda qayta topshirish bitta mashg'ulot hisoblanadi.
- So'zlarni takrorlash (`reviewService.js`, `wordDeckService.js`): dars o'tilganda uning so'zlari o'sha tranzaksiyada `wordCards` ga tushadi (`recordStudy`). To'g'ri javob — keyingi bosqich, xato — 1-bosqich, oxirgi bosqichdan keyin so'z yodlangan. Intervallar (1, 3, 7, 14, 30 kun), so'zlar soni, mukofot va uning kunlik chegarasi faqat `config/review.js` da.
- Tarjima va rasm kartochkada emas, darsda turadi. Darsdan olib tashlangan so'z so'ralmaydi. Sana o'quvchi soat mintaqasi bo'yicha (`streak.timeZone`), mukofot kuni esa UTC bo'yicha.
- Takrorlash har bir kursda alohida. Savol va to'g'ri javoblar serverda, javob bergandan keyingina qaytadi. Savolga bir marta javob beriladi. Tugagan mashg'ulot kunni seriyaga qo'shadi, lekin `studyEvents` ga yozilmaydi: «yangi so'zlar» topshiriqlariga ta'sir qilmaydi.
- `review` topshirig'i (5, 10, 20 so'z) `wordCards.reviewedAt` dan hisoblanadi, faqat shuncha so'z takrorlashni kutayotgan bo'lsa beriladi. Kun topshirig'ida hamma kurslar so'zlari, kurs kvestida (`reviewCourse`) faqat shu kursniki.
- `npm run fill-word-decks`: oldin o'tilgan darslar so'zlarini qo'shadi, kuniga 20 tadan taqsimlaydi. `--yes` siz faqat reja, takror ishga tushirish xavfsiz.
- Topshiriqlar kuni o'quvchi soat mintaqasi bo'yicha (`?tz=Asia/Tashkent`, brauzer yuboradi). Joriy to'plam tugamaguncha yangisi yaratilmaydi, shuning uchun mintaqani almashtirish ortiqcha mukofot bermaydi. Kunlik mukofot va shaxmat masalasi avvalgidek UTC bo'yicha.
- Kurs kvesti: har bir boshlangan kursda kuniga bitta, turlari bo'lim `slug` iga bog'liq (`COURSE_KINDS`), yangi bo'lim uchun `any`. Boshqa kursdagi mashg'ulot hisoblanmaydi. Nazorat darsi nomidan aniqlanadi (`isControlLesson`).
- Yangi topshiriq turi qo'shilsa: shablon, `countQuest`, `isPossible` va hamma lug'atda `quests.texts`.
- «Ещё задачи» (`practiceService.js`): matematika va fizika darslarida cheksiz masala. Generatorlar `utils/practice` da (192 ta shablon): formula, sonlar oralig'i, javob turi va yechim qadamlari. Masalada matn yo'q, faqat lug'at kalitlari (`practice` bo'limi) va sonlar, shuning uchun u 24 tilda ishlaydi.
- Dars mavzulari: `lessons.practice` bo'lsa, shu (admin «Задачи» vkladkasida tanlaydi, bo'sh ro'yxat tugmani olib tashlaydi), bo'lmasa — `config/practice.js` dagi ro'yxat, u kurs va dars nomi bo'yicha. Mukofot, kunlik chegara va daraja oshishi ham shu faylda.
- To'g'ri javob brauzerga faqat javob berilgandan keyin boradi. Bitta masala bir marta hisoblanadi: `taskId` eski bo'lsa, 409 `PRACTICE_TASK_CHANGED`. Qisqartirilmagan kasr xato emas, qayta javob so'raladi. Ketma-ket 3 ta to'g'ri javobdan keyin daraja oshadi.
- Har 5 ta to'g'ri masala uchun 3 olmos, kuniga ko'pi bilan 3 marta (UTC). Shu 5 ta masala kunni seriyaga ham qo'shadi. Sayt kabinetni har masaladan keyin emas, 5 ta masaladan keyin va sahifadan chiqqanda yangilaydi (`refreshRewards`), aks holda so'rovlar limiti (15 daqiqada 300) tugaydi. `practice` topshirig'i (5, 10, 20 masala) faqat masalali darsi ochiq o'quvchiga beriladi.
- Yutuqlar (`achievementService.js`): 34 ta nishon, ro'yxati, chegaralari va mukofoti faqat `config/achievements.js` da (bronza 5, kumush 15, oltin 40 olmos). `key` ni o'zgartirma: bazada shu yoziladi. Yangi tur qo'shilsa: `achievementCounts.js`, `badgeIcons.js` va hamma lug'atda `achievements.groups` hamda `achievements.texts`.
- Yutuqlar har mashg'ulotdan keyin fonda tekshiriladi, o'quvchi javobni kutmaydi (`giveRewards(userId, event)`: avval topshiriqlar, keyin `await` siz yutuqlar, xato faqat logda). Faqat shu mashg'ulotga tegishli guruhlar hisoblanadi (`EVENT_KINDS`), hamma nishoni olingan guruh o'tkazib yuboriladi. Sayt yangisini 3 soniyadan keyin so'raydi (`CabinetContext.js`). Takrordan `userId + key` indeksi va olmoslar tarixidagi `key` saqlaydi. Olingan nishon qaytarib olinmaydi.
- Yutuqlar paydo bo'lishidan oldingi o'quvchida `achievementsSince: null`. Uning birinchi tekshiruvi eski xizmatlari uchun nishonlarni olmossiz va xabarsiz beradi: skript (`npm run grant-achievements`, `--yes` siz faqat reja) yoki saytga birinchi kirish.
- Haftalik ligalar (`leagueService.js`, qoidalari bazasiz `utils/league.js` da): 7 ta liga, guruh hajmi, guruhning necha foizi yuqoriga (25%) va pastga (20%, pastga yaxlitlanadi) o'tishi, mukofotlar, ishga tushgan vaqt va hafta soat mintaqasi faqat `config/leagues.js` da. `key` ni o'zgartirma: bazada shu yoziladi. Yangi liga qo'shilsa, hamma lug'atda `league.names` ga ham yoz.
- Hafta dushanba 00:00 da Toshkent vaqti bilan boshlanadi. O'quvchi haftaning birinchi mashg'ulotidan keyin fonda guruhga tushadi (`giveRewards` → `joinLeague`). O'qimagan o'quvchi guruhga kirmaydi va ligasi o'zgarmaydi.
- Liga ochkosi alohida saqlanmaydi: `diamondTransactions` dan shu hafta ishlangan olmoslar yig'iladi, `admin` va `league` sanalmaydi. Ochko teng bo'lsa, uni oldin yig'gan yuqori turadi. 0 ochko bilan yuqoriga chiqilmaydi va mukofot berilmaydi. Guruhda 5 kishidan kam bo'lsa, mukofot yo'q. `LEAGUE_STARTED_AT` dan oldingi olmoslar sanalmaydi.
- Haftani yangi haftada kabinetga birinchi kirgan odam yakunlaydi (`GET /users/me/league`), cron kerak emas: o'zining guruhi darhol, boshqalarniki fonda. Har bir guruh bitta tranzaksiyada yopiladi, takror hisoblash hech narsani o'zgartirmaydi. Zaxira: `npm run close-leagues`, `--yes` siz faqat reja.
- Liga jadvalida faqat ism, avatar va ochko, `userId` ham yo'q. `isLeagueHidden` o'quvchi jadvalda ko'rinmaydi va o'rin olmaydi, ligasi saqlanadi.
- «Ещё задачи» javoblari 7 kundan keyin o'chadi, shuning uchun hamma vaqtdagi soni `users.solvedTasks` da.
- Kun shaxmat masalasi (`puzzleService.js`): «bir yurishda mot», kuniga bir marta 2 olmos, `chessPuzzles` dan (`isDaily`: oqlar, reytingi 1000 gacha, 132 ta). Yurishni faqat server tekshiradi, yechim yechilgandan keyingina qaytadi. `/learn/chess?tab=daily` da ochiladi. Bosh sahifadagi masala ham shu ro'yxatdan, lekin boshqa kunniki. `npm run check-puzzles` faylni chess.js bilan tekshiradi.
- Trenajyorlar (`utils/trainers.js`, 11 ta): o'tilgan o'yin uchun 2 olmos, o'tilgan o'yindagi yangi rekord uchun yana 5 olmos. Har bir trenajyorda kuniga ko'pi bilan 3 ta o'yin va 3 ta rekord mukofoti. O'yin `pass` chegarasiga yetsa, o'tilgan hisoblanadi (`isPassed`). Kuchsiz natija `best` ga yoziladi, lekin mukofot berilmaydi.
- Trenajyor vaqtini server hisoblaydi: o'yin boshida `POST /rewards/trainers/start` sessiya ochadi, natija `sessionId` bilan keladi. Sessiya o'ziniki, shu trenajyorniki, ishlatilmagan va 30 daqiqadan eski bo'lmasligi kerak, aks holda 409 `GAME_NOT_ACTIVE`. Bitta sessiya — bitta natija. O'yin `minTime` dan tez tugasa, 400 `IMPOSSIBLE_RESULT`. `schulte`, `stroop` va `magic` da serverdagi vaqt yuborilgan natijadan katta bo'lsa, serverniki yoziladi.
- Trenajyordagi to'g'ri javoblar sonini brauzer yuboradi, server faqat chegaralar va vaqtni tekshiradi.
- `earned` hech qachon kamaymaydi, `balance` 0 dan kichik bo'lmaydi.
- Reyting `diamonds.earned` bo'yicha: dunyo, davlat, viloyat. Xarid reytingni pasaytirmaydi.
- Do'kon faqat olmosga ishlaydi, haqiqiy pul yo'q.
- Olmos, vaqt va to'g'ri javoblarni faqat backend hisoblaydi. Test boshida to'g'ri javoblar frontendga yuborilmaydi.
- Balans va `diamondTransactions` bitta MongoDB tranzaksiyasida o'zgaradi. `key` bir mukofotni ikki marta berishdan saqlaydi.

Test qoidalari:

- Darsda bitta test, 5–50 savol. Urinishi bor test o'chirilmaydi, faqat o'zgartiriladi. Uning darsi ham o'chirilmaydi.
- Bitta testga bir vaqtda bitta `active` urinish. Savollar urinishga aralashtirilib nusxalanadi.
- Savolga bir marta javob beriladi. Javobdan keyin faqat to'g'ri yoki noto'g'riligi qaytadi.
- Vaqtni server hisoblaydi. Vaqt tugagandan keyin kelgan javob hisobga olinmaydi.
- Oxirgi javob yoki 3-xato urinishni o'zi tugatadi. `/finish` — muddatidan oldin taslim bo'lish, natija `failed`.
- `failed` dan keyin qaysi savolda xato borligi ko'rinadi, to'g'ri javoblar yo'q. `passed` dan keyin to'liq tahlil.
- Testi bor dars faqat test muvaffaqiyatli topshirilganda o'tilgan hisoblanadi.

## API (`/api/v1`)

Ro'yxatlar: `{ data, meta }`. `limit`: odatda 12, ko'pi bilan 50. Xatolar: `{ error: { code, message, details } }`.

| Yo'l | Ruxsat |
| --- | --- |
| POST /auth/register, /auth/login | hamma |
| POST /auth/refresh, /auth/logout | refresh-cookie |
| POST /auth/email/confirm, /auth/email/code | kirgan: `{ code }` bilan tasdiqlash, kodni qayta yuborish |
| POST /auth/forgot-password | hamma, javob doim bir xil (202) |
| POST /auth/reset-password | xatdagi token, `{ token, password }`, javob 204 |
| GET, PATCH /users/me | kirgan |
| GET /users/me/stats | kirgan |
| POST /users/me/activity | kirgan, javob 204 |
| GET /users/me/streak?tz= | kirgan |
| GET /users/me/achievements | kirgan: hamma nishonlar va jarayon |
| GET /users/me/achievements/new, POST /users/me/achievements/seen | kirgan: hali ko'rsatilmagan yangilari; `{ keys }` — ko'rsatildi |
| GET /users/me/league | kirgan: ligasi, guruh jadvali va o'tgan hafta natijasi |
| GET /users/me/courses | kirgan |
| GET /users/me/favorites | kirgan |
| GET /users/me/favorite-lessons, /users/me/notes, /users/me/assignments | kirgan |
| GET /users/me/tasks?tz= | kirgan, kun topshiriqlari ham shu yerda |
| GET /users/me/diamonds?page=&limit= | kirgan |
| GET /users/me/purchases | kirgan |
| PUT /users/me/equipment | kirgan |
| GET /locations | hamma |
| GET /categories | hamma |
| GET /courses?search=&names=&category=&track=&level=&page=&limit= (`names` — tarjimasi qidiruvga mos kelgan asl nomlar; javobda `lessonCount` ham bor) | hamma |
| GET /courses/:id | hamma |
| POST /courses/:id/enroll | kirgan, `{ startLesson }` majburiy emas: dars raqami |
| DELETE /courses/:id/enroll | kirgan: kursni ro'yxatdan olib tashlaydi, javob 204 |
| GET /courses/:id/progress, /courses/:id/words | kursni boshlagan |
| GET, POST /courses/:id/review | kursni boshlagan: nechta so'z kutmoqda; mashg'ulotni boshlash yoki davom ettirish |
| POST /reviews/:id/answer | mashg'ulot egasi, `{ questionId, option }` |
| PUT, DELETE /courses/:id/favorite | kirgan |
| GET /lessons/:id | kursni boshlagan |
| PUT /lessons/:id/complete | kursni boshlagan |
| PUT, DELETE /lessons/:id/favorite | kursni boshlagan |
| GET, PUT /lessons/:id/note | kursni boshlagan |
| POST /lessons/:id/practice | kursni boshlagan: joriy masala yoki yangisi |
| POST /lessons/:id/practice/answer | kursni boshlagan, `{ taskId, answer }` |
| POST /lessons/:id/steps | kursni boshlagan: joriy taxta topshirig'i; `{ isRestart }` — hammasini qaytadan |
| POST /lessons/:id/steps/move | kursni boshlagan, `{ step, played, from, to, promotion }` |
| POST /lessons/:id/steps/answer | kursni boshlagan, `{ step, option, square }`: «Дальше» yoki savolga javob |
| GET, POST /lessons/:id/ai | kursni boshlagan |
| GET /tests/:id | kursni boshlagan, savollarsiz |
| POST /tests/:id/attempts | kursni boshlagan |
| GET /attempts/:id | urinish egasi |
| POST /attempts/:id/answer, /attempts/:id/finish | urinish egasi; javob `{ questionId, option }`, `isFree` savolda `{ questionId, square }` |
| GET /attempts/my?testId=&page=&limit= | kirgan |
| PUT /assignments/:id/submission | kursni boshlagan |
| GET /courses/:id/quest?tz= | kursni boshlagan |
| GET /rewards/quests/example | hamma, mehmon uchun namuna |
| GET, POST /rewards/daily | kirgan |
| GET, POST /rewards/puzzle | kirgan |
| GET /chess | kirgan: reyting, statistika, bugun qolgan mukofotlar |
| GET /chess/example | hamma: bosh sahifadagi «мат в один ход» |
| POST /chess/puzzle | kirgan: joriy masala yoki yangisi |
| POST /chess/puzzle/move | kirgan, `{ puzzleId, played, from, to, promotion }` |
| GET, POST /chess/games | kirgan: oxirgi 20 partiya; `{ gameId, level, color, moves, stopped }` — tugagan partiyani saqlash |
| GET, POST /chess/matches | kirgan: partiyalarim va taklif yaratish, `{ side, time }` |
| GET /chess/matches/:code?version= | taklifni har bir kirgan ko'radi, partiyani faqat ikki o'yinchi |
| POST /chess/matches/:code/accept, DELETE /chess/matches/:code | kirgan: taklifni qabul qilish; o'z taklifini bekor qilish, javob 204 |
| POST /chess/matches/:code/move | o'yinchi, `{ played, from, to, promotion }` |
| POST /chess/matches/:code/action | o'yinchi, `{ action }`: `resign`, `offerDraw`, `acceptDraw`, `declineDraw`, `claim`, `rematch` |
| POST /rewards/streak/freeze?tz= | kirgan, `{ requestId }`: muzlatish sotib olish |
| GET /rewards/trainers | kirgan, rekordlar va bugun qolgan mukofotlar |
| POST /rewards/trainers/start | kirgan, `{ trainer }` → `{ sessionId }` |
| POST /rewards/trainers | kirgan, `{ trainer, sessionId, score }` |
| GET /leaderboard?scope=world\|country\|region&page=&limit= | world: hamma, country va region: kirgan |
| GET /shop/items | hamma |
| POST /shop/items/:id/buy | kirgan |
| POST /telegram/link-code | kirgan |
| POST /telegram/webhook | maxfiy sarlavha |
| CRUD /admin/categories, courses, lessons, tests, assignments, shop-items | admin |
| GET /admin/submissions, PATCH /admin/submissions/:id | admin |
| PUT /admin/categories/:id/position, /admin/lessons/:id/position | admin |
| GET, PUT /admin/lessons/:id/editor | admin |
| GET /admin/submissions/counts | admin |
| GET /admin/stats?days=7\|30\|90&tz=+05:00 | admin |
| GET /admin/users?search=&role=&online=true&blocked=true&page=&limit=, /admin/users/:id, /admin/users/:id/diamonds | admin, faqat `user` larni ko'radi |
| PUT, DELETE /admin/users/:id/block | admin |
| GET /admin/purchases | admin |
| GET /admin/leaderboard?country=UZ&region=samarkand | admin |
| GET /admin/reports/students, courses, diamonds | admin |
| POST /admin/users/:id/diamonds, PATCH /admin/users/:id/role | superAdmin |
| GET /admin/audit-logs | superAdmin |

## Xavfsizlik (majburiy)

- Parol: argon2 yoki bcrypt. `passwordHash` hech qachon javobda qaytmaydi.
- Access Token: JWT, 15 daqiqa, frontendda faqat xotirada. `localStorage` ishlatilmaydi.
- Refresh Token: 7 kun, `HttpOnly`, `Secure`, `SameSite=Lax` cookie. Bazada faqat xeshi. Har yangilashda almashtiriladi; eski token qayta kelsa, foydalanuvchining barcha sessiyalari bekor qilinadi.
- Pochtani tasdiqlash (`emailCodeService.js`): 6 xonali kod, 15 daqiqa, 5 ta xato urinish. Bazada faqat HMAC xeshi. Xat daqiqada 1 ta, soatiga 5 ta, hisob bazada. `emailUnconfirmedSince` faqat ro'yxatdan o'tganda yoziladi: bo'sh bo'lsa, pochta tasdiqlangan (eski o'quvchilar ham). Tasdiqlanmagan pochta o'qishga xalaqit bermaydi. Raqamlar `config/emailRules.js` da.
- Parolni tiklash (`passwordResetService.js`): havola 30 daqiqa va bir marta ishlaydi, bazada faqat xeshi. Server xatni kutmaydi va pochta bor-yo'qligini aytmaydi. Yangi paroldan keyin barcha refresh-tokenlar o'chadi, eski access-token ham ishlamaydi: tokendagi `pv` `passwordChangedAt` ga teng bo'lishi shart.
- Xatlar (`mailService.js`): Brevo HTTPS API, SMTP emas (bepul Render uni yopadi). Kalit yo'q bo'lsa: kompyuterda xat konsolga chiqadi, Render'da yuborilmaydi, jurnalga kod va havola yozilmaydi. Xatda o'quvchi ismi yo'q: aks holda begona pochtaga istalgan matnni yuborish mumkin bo'lardi.
- `npm run delete-unconfirmed`: 7 kun tasdiqlanmagan va hech narsa o'qimagan `user` larni o'chiradi, `--yes` siz faqat reja.
- Brauzer `/api` ga Vercel domeni orqali murojaat qiladi, Next.js so'rovni Express'ga uzatadi (`Set-Cookie` o'zgarmaydi). Foydalanuvchi IP'si faqat Vercel qo'ygan sarlavhadan olinadi. Backend 5 soniya javob bermasa, «Сервер просыпается, подождите» chiqadi. GET o'zi qaytariladi, POST hech qachon (istisno: do'st bilan partiyadagi yurish). Express'da `trust proxy` hostingga mos sozlanadi.
- Har bir body, params va query Zod bilan tekshiriladi. Mongoose'da `sanitizeFilter` yoqiladi.
- Rol va egalik backendda tekshiriladi. Frontenddagi tekshiruv yetarli emas.
- helmet, CORS (faqat frontend manzili), rate limit butun API uchun (kirish, ro'yxatdan o'tish va AI uchun qattiqroq).
- Markdown ichida xom HTML o'chirilgan. Havolalar faqat `https://`.
- Maxfiy kalitlar faqat `.env` da. `.env` `.gitignore` ichida. Repoda faqat `.env.example`.

## AI yordamchi

- So'rov faqat backend orqali. Savol bilan birga dars matni yuboriladi.
- Faqat dars mavzusida javob beradi, test va vazifalarning tayyor javobini bermaydi.
- Bir foydalanuvchiga kuniga 10 ta savol. Yonida «AI xato qilishi mumkin» yozuvi turadi.
- AI ishlamasa, dars baribir ochiladi.

## Katalog

10 bo'lim: Tillar, Tabiiy fanlar, Fanlar va imtihonlar, Matematika, Shaxmat, IT, Tafakkurni rivojlantirish, Dunyo haqida bilim, Biznes va moliya, Dizayn va ijod.

Har bir bo'limning o'z qahramoni bor. U bo'lim kartochkasida va shu bo'limdagi har bir kursda turadi:

| `slug` | Bo'lim | Qahramon (`hero`) | Ismi | Kurslar |
| --- | --- | --- | --- | --- |
| languages | Tillar | book | Клёви | 30 |
| school | Tabiiy fanlar | flask | Буль | 23 |
| science | Fanlar va imtihonlar | atom | Атомик | 7 |
| math | Matematika | calc | Плюсик | 3 |
| chess | Shaxmat | queen | Гамбит | 1 (bazada 6) |
| it | IT | robot | Пиксель | 19 |
| thinking | Tafakkurni rivojlantirish | bulb | Лампик | 9 |
| world | Dunyo haqida bilim | globe | Глобик | 11 |
| business | Biznes va moliya | pig | Копи | 10 |
| design | Dizayn va ijod | paint | Мазок | 9 |

Til va shaxmatdan boshqa 91 ta kursda `icon` (emoji) bor, ro'yxati `scripts/generalCourses.js` da. Til va shaxmat kurslarida `icon: null`.

Tillar (5 ta, har birida 6 daraja, A0–C1):

| `track` | Til | Davlat |
| --- | --- | --- |
| en | Ingliz | 🇬🇧 Buyuk Britaniya |
| es | Ispan | 🇪🇸 Ispaniya |
| fr | Fransuz | 🇫🇷 Fransiya |
| de | Nemis | 🇩🇪 Germaniya |
| ru | Rus | 🇷🇺 Rossiya |

Shaxmat (`track`: `chess`) bazada ham 6 darajadan iborat, lekin o'quvchiga faqat A0 «Шахматы» nomi bilan ko'rinadi.

Darslar rus tilida yoziladi. Rus tili kursida (`track`: `ru`) tushuntirishlar o'zbek tilida.
Dars matnini o'ylab topma, uni foydalanuvchi beradi.

Himoyagacha 5 ta kurs to'liq tayyorlanadi, har birida 5 dars: Ingliz tili, Informatika, Algebra, Shaxmat asoslari, HTML va CSS. Qolgan kurslar `soon` holatida. Bayroq va davlat faqat til kurslarida ko'rinadi.

## Interfeys tillari

- Yangi til: `locales/<kod>.json` va `lib/locales.js` dagi ro'yxatga bitta qator. O'ngdan chapga yoziladigan tilga `dir: 'rtl'`, Chrome bilmaydigan tilga `isRare: true` qo'shiladi: uning oy va davlat nomlarini server tayyorlaydi (`lib/intlData.js`).
- Komponentda matn `const { ui, fill, plural } = useLocale()` orqali olinadi, sahifa sarlavhasi `titleOf(...)` orqali. Kodda ruscha matn yozilmaydi.
- Brauzerga faqat tanlangan til lug'ati boradi. Tarjimasi yo'q matn inglizcha chiqadi.
- Til `klevio-locale` cookie'sida, kirgan odamda `users.language` da ham saqlanadi. Kirganda profildagi til olinadi.
- Son, sana va ko'plik shakllari faqat `lib/locale.js` dagi Intl funksiyalari bilan chiqariladi.
- Server xatosi kodi bo'yicha tarjima qilinadi (`errors` bo'limi), maydon xatolari ham: `details` da `code` va `limit` bor. Yangi `AppError` kodi qo'shilsa, uni hamma lug'atga yoz.
- Seed'dagi bo'lim, kurs va buyum nomlari `names` bo'limida, viloyatlar `regions` da tarjima qilinadi. Bazadagi nom o'zgarsa, admin yozgani ko'rinadi. `seed` ga yangi nom qo'shilsa, lug'atlarga ham qo'sh.
- Dars, test, uy vazifasi va kurs tavsifining tarjimasi asl matndan alohida, `translations` maydonida turadi (`utils/translations.js`). Sayt tilni `Accept-Language` da yuboradi, `setLocale` uni `req.locale` ga yozadi, API matnni shu tilda qaytaradi. Tarjima yo'q bo'lsa, asl matn va «Объяснения на русском» belgisi chiqadi (`contentLocale: null`).
- `npm run import-translations -- english-a0 uz` (yoki `english-all uz`, `spanish-all uz`): avval butun fayl asl fayl bilan solishtiriladi, keyin bitta tranzaksiyada yoziladi. Bazadagi matni fayldan farq qiladigan dars o'tkazib yuboriladi. Dars ruscha nomi bo'yicha topiladi (tarjima faylida `original`), faylda hamma dars bo'lishi shart emas: `english-a0.uz.json` da 30 tadan 11 tasi bor, qolganlari ruscha chiqadi.
- Asl matn o'zgarsa, shu qism tarjimasi `isOutdated: true` bo'ladi: o'quvchi uni asl tilda ko'radi, admin esa ogohlantirishni. Bu `save()` da ishlaydi, shuning uchun bu modellarda matnni `updateOne` bilan o'zgartirma.
- Test javobi variant raqami bo'yicha tekshiriladi. Variantlar hamma tilda bir xil aralashtiriladi, til test o'rtasida almashsa ham hech narsa buzilmaydi.
- Interfeys tili almashganda `useApi` ma'lumotni o'zi qayta so'raydi.
- `letters` yo'q A0 kursida «Весь алфавит» bloki birinchi darsda turadi (`AlphabetBlock`).
- Yangi interfeys tili qo'shilganda faqat lug'at tarjima qilinadi. Harf nomlari (`alphabets.json`, faqat ru va uz) va darslar tarjima qilinmaydi: harf nomi ko'rinmaydi, dars ruscha chiqadi.
- O'ngdan chapga tillarda `fill` qo'yilgan matnni ko'rinmas belgilar bilan o'raydi (`lib/locale.js`). Bazadan kelgan matnga `dir="auto"` yoki `<bdi>`, ishorali songa `<bdi dir="ltr">` qo'yiladi.
- CSS'da `left/right` o'rniga `inline-start/inline-end`, strelkalarga `.arrow` klassi. Doska va grafiklar doim `dir="ltr"`.
- Har o'zgarishdan keyin: `npm run check-locales`.

## Frontend qoidalari

- Har bir sahifada loading, bo'sh holat va xato holati bor.
- Avval mobil ekran, keyin kompyuter. Qorong'i va yorug' mavzu CSS o'zgaruvchilari orqali.
- Takrorlanadigan qismlar `components/ui` ga chiqariladi.
- Bosh sahifadagi «Начать учиться» va «Выбрать курс» tugmalari `/courses` ga olib boradi. Manzil bitta joyda: `app/(site)/page.js` dagi `START_HREF`.
- Bosh sahifadagi qahramon savollari: har birida 5 ta, matni lug'atda (`home.quiz.questions`), javoblar `localStorage` da har bir qahramon uchun alohida (`lib/heroQuiz.js`). Olmos berilmaydi.
- Admin kurslar ro'yxatidagi «Bo'lim» va «Holat» filtrlari brauzerda saqlanadi (`lib/courseFilter.js`).
- Hali tayyor bo'lmagan sahifalarga havola qo'yilmaydi.

## Ish tartibi

- [x] 1. Papkalar, Git, `.gitignore`, `.env.example`, Express va `GET /health`
- [x] 2. MongoDB ulanishi, xatolar middleware'i, `users` modeli
- [x] 3. Ro'yxatdan o'tish, kirish, refresh, chiqish, rollar, superAdmin skripti
- [x] 4. Bo'limlar, kurslar, darslar: CRUD, qidiruv, filtr, sahifalash
- [x] 5. Kursni boshlash, progress, sevimlilar, eslatmalar
- [x] 6. Testlar, jonlar, olmoslar, kunlik mukofot
- [x] 7. Vazifalar va tekshirish, reyting, do'kon, statistika, Audit Log
- [x] 8. Sinov uchun deploy. `trust proxy` ni hostingga moslash. Umumiy rate limit kirgan foydalanuvchilar uchun IP emas, `userId` bo'yicha hisoblansin: aks holda bitta maktab tarmog'idagi butun sinf 429 xatosini oladi
- [x] 9. Next.js: mavzu, kirish, katalog, kurs, dars, test
- [x] 10. O'quvchi kabineti `/learn` (namuna: `design/cabinet.html`): mehmon yo'li, darslar zinasi, bir nechta kurs, so'zlar va talaffuz, uy vazifalari, sevimlilar, eslatmalar, kun topshiriqlari, shaxmat masalasi, top, do'kon, profil
- [x] 11. Admin paneli `/admin` (namuna: `design/admin.html`), mobil ko'rinish
- [ ] 12. Telegram bot: /start, /words, /translate, /test, /grammar, /speak, /unlink va vazifa tekshirilgani haqida xabar
- [ ] 13. AI yordamchi
- [ ] 14. Xavfsizlikni tekshirish, testlar, Swagger
- [ ] 15. Yakuniy deploy, README, taqdimot

Vaqt yetmasa, birinchi bo'lib keyinga suriladi: shaxmat doskasi, so'z talaffuzi, eslatmalar. Telegram bot TZ bo'yicha majburiy.

### Qayerda to'xtadik (2026-12-20)

Interfeys tillari tayyor: 24 ta. Admin paneli faqat ru, uz, en da, qolgan tillarda inglizcha chiqadi.

Darslar tarjimasi va alifbo tayyor. Hozir faqat `english-a0.uz.json` bor, uni ishchi bazaga foydalanuvchi o'zi yuklaydi.

Sarlavhadagi til tanlash, shaxmat kursi (o'yin va masalalar) va ispancha darslarni yuklash tayyor. Ispan va fransuz tilining 6 ta darajasi ham bor. Nemis va rus tili uchun nomlar va alifbo tayyor, dars fayllarini foydalanuvchi beradi.

11-qadam tayyor, `main` ga qo'shilgan. Keyingisi — 12-qadam: Telegram bot.

Bezakli dars sahifasi va ingliz tili darslari (A0–C1, har birida 30 ta) tayyor. Saytda bor kurslarni foydalanuvchi `npm run update-lessons` bilan yangilaydi. Darslarni ishchi bazaga foydalanuvchi o'zi yuklaydi: `npm run import-lessons -- english-all`, keyin kurslarni admin panelida ochadi.

Foydalanuvchi bergan tartib: har bir qism alohida branch'da, tekshirilgach commit, `main` ga merge va push. `main` ga push darhol saytga chiqadi. Tekshiruv `klevio_test` da, keyin faqat u o'chiriladi.

## Потом (admin paneli uchun, hozir qilinmaydi va menyuda ko'rsatilmaydi)

Moderatorlar, o'quvchilarga xabarlar, darsga shikoyatlar, savat (o'chirilganini qaytarish), sozlamalar, kod bilan kirish, zaxira nusxalar. Ular `design/admin.html` da bor, lekin foydalanuvchi so'ramaguncha qilinmaydi. Klevio'da XP va Premium yo'q.

## Keyingi bosqichlar (hozir qilinmaydi)

2. Challenge, kurslarga sharhlar
3. Kartochkalar, kalendar, bildirishnomalar, kutubxona, sertifikatlar
4. AI: vazifa tekshirish, konspekt, test yaratish, tarjimon, talaffuz, o'quv rejasi
5. Do'stlar, WebSocket, duellar, jamoalar, turnirlar
6. Laboratoriyalar, brauzerda kod muharriri, Google orqali kirish
