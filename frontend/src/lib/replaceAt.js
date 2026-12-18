// Новый список, где на месте index стоит value. Старый не меняется, иначе React не заметит правку
export function replaceAt(list, index, value) {
  return list.map((item, i) => (i === index ? value : item));
}
