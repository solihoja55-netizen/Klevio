// Страны и области для профиля. В базе храним коды, а не названия
const ISO_CODES = `
AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS
BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE
EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM
HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC
LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA
NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW
SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO
TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW
`;

// Области пока есть только у Узбекистана
const REGIONS = {
  UZ: [
    { code: 'tashkent-city', name: 'Ташкент' },
    { code: 'andijan', name: 'Андижанская область' },
    { code: 'bukhara', name: 'Бухарская область' },
    { code: 'jizzakh', name: 'Джизакская область' },
    { code: 'kashkadarya', name: 'Кашкадарьинская область' },
    { code: 'navoi', name: 'Навоийская область' },
    { code: 'namangan', name: 'Наманганская область' },
    { code: 'samarkand', name: 'Самаркандская область' },
    { code: 'surkhandarya', name: 'Сурхандарьинская область' },
    { code: 'syrdarya', name: 'Сырдарьинская область' },
    { code: 'tashkent', name: 'Ташкентская область' },
    { code: 'fergana', name: 'Ферганская область' },
    { code: 'khorezm', name: 'Хорезмская область' },
    { code: 'karakalpakstan', name: 'Республика Каракалпакстан' },
  ],
};

// Русские названия стран знает сам Node.js
const countryNames = new Intl.DisplayNames(['ru'], { type: 'region' });

export const COUNTRY_CODES = ISO_CODES.trim().split(/\s+/);

export function hasRegions(country) {
  return Boolean(REGIONS[country]);
}

export function isRegionOf(country, region) {
  return Boolean(REGIONS[country]?.some((item) => item.code === region));
}

// «Узбекистан, Самаркандская область». Пустая строка, если страна не указана
export function getLocationName(country, region) {
  if (!country) {
    return '';
  }
  const regionName = REGIONS[country]?.find((item) => item.code === region)?.name;
  return [countryNames.of(country), regionName].filter(Boolean).join(', ');
}

// Узбекистан первый, остальные по алфавиту
export const LOCATIONS = COUNTRY_CODES.map((code) => ({
  code,
  name: countryNames.of(code),
  regions: REGIONS[code] ?? [],
})).sort((a, b) => {
  if (a.code === 'UZ' || b.code === 'UZ') {
    return a.code === 'UZ' ? -1 : 1;
  }
  return a.name.localeCompare(b.name, 'ru');
});
