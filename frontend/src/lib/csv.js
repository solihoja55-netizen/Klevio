// Excel в русской Windows ждёт точку с запятой, а по BOM узнаёт кодировку UTF-8
const BOM = '\uFEFF';
const DELIMITER = ';';

function toCell(value) {
  if (typeof value === 'number') {
    return String(value);
  }
  let text = String(value ?? '');
  // Имя вроде «=1+1» Excel посчитал бы формулой. С апострофом это обычный текст
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return /[";\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

// rows — список строк, каждая строка — список значений
export function toCsv(rows) {
  return BOM + rows.map((row) => row.map(toCell).join(DELIMITER)).join('\r\n');
}

export function downloadCsv(fileName, rows) {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  // Не сразу: браузер ещё читает файл
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
