import { z } from 'zod';

// Живые блоки уроков «Знаний о мире»: visual.world. Показывает их WorldBlocks на фронтенде.
// Фото — ключ файла из frontend/public/world/photos (без .jpg), флаг — код страны из public/flags
const text = (max) => z.string().trim().min(1).max(max);
const key = z.string().regex(/^[a-z0-9-]{1,12}$/, 'Фото: латинские буквы, цифры и дефис, до 12 знаков');
const flag = z.string().regex(/^[a-z]{2}$/, 'Флаг: код страны из двух букв');
const lon = z.number().min(-180).max(180);
const lat = z.number().min(-90).max(90);
const countryId = z.string().regex(/^\d{3}$/, 'Страна: трёхзначный код ISO 3166, например "860"');

const place = z.strictObject({
  name: text(60),
  fact: text(200),
  lat,
  lon,
  photo: key.optional(),
  flag: flag.optional(),
});

export const lessonWorldSchema = z
  .strictObject({
    // tour — путешествие по остановкам, globe — глобус с точками, planets — планетарий,
    // storm — опыт с громом, daylength — долгота дня в любой стране
    mode: z.enum(['tour', 'globe', 'planets', 'storm', 'daylength']).optional(),
    title: text(80).optional(),
    places: z.array(place).max(12).optional(),
    highlight: z.array(countryId).max(40).optional(),
    soft: z.array(countryId).max(20).optional(),
    start: z.tuple([lon, lat]).optional(),
    zoom: z.number().min(0.8).max(5).optional(),
    tourZoom: z.number().min(0.8).max(5).optional(),
    route: z.array(z.tuple([lon, lat])).max(40).optional(),
    grid: z.boolean().optional(),
    marker: z.enum(['dot', 'mountain']).optional(),
    country: flag.optional(), // страна по умолчанию в опыте с долготой дня
    planets: z.array(z.strictObject({ name: text(30), fact: text(160) })).length(8).optional(),
    hero: z
      .strictObject({
        photo: key,
        kicker: text(60).optional(),
        title: text(60),
        position: z.string().regex(/^\d{1,3}% \d{1,3}%$/).optional(),
      })
      .optional(),
    facts: z.array(z.strictObject({ title: text(40), text: text(240) })).max(3).optional(),
    mapQuiz: z.array(z.strictObject({ id: countryId, name: text(60) })).max(5).optional(),
  })
  .refine((w) => !w.mode || w.title, 'У живого блока нужен title')
  .refine((w) => !['tour', 'globe'].includes(w.mode) || w.places?.length, 'Путешествию и глобусу нужны places')
  .refine((w) => w.mode !== 'planets' || w.planets?.length === 8, 'Планетарию нужны 8 planets');
