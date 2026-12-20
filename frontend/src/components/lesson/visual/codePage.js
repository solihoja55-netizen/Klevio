// Страница для рамки, в которой работает код ученика. CSP закрывает коду сеть:
// он не может ничего загрузить или отправить

const CSP = [
  "default-src 'none'",
  "style-src 'unsafe-inline'",
  "script-src 'unsafe-inline' blob:",
  'worker-src blob:',
  'img-src data:',
  "form-action 'none'",
].join('; ');
const HEAD = `<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${CSP}">`;
const COLORS = 'margin:0;padding:16px;background:#fff;color:#16294d;';
const TIME_LIMIT = 3000; // мс: столько может работать код, потом останавливаем бесконечный цикл

// Функции ниже попадают в рамку текстом, поэтому снаружи они ничего не берут
const toScript = (action, ...values) =>
  `<script>(${action})(${values.map((value) => JSON.stringify(value).replace(/</g, '\\u003c')).join(',')})</script>`;

// Ссылка увела бы рамку с урока. Переход по # делаем сами: адрес рамки для него не подходит
function keepLinksInside() {
  addEventListener('click', (event) => {
    const href = event.target.closest('a[href]')?.getAttribute('href');
    if (href === undefined) {
      return;
    }
    event.preventDefault();
    if (href.length > 1 && href.startsWith('#')) {
      document.getElementById(href.slice(1))?.scrollIntoView();
    }
  });
}

// Консоль: печатает строки, ошибки красным
function showConsole(code, timeLimit) {
  function put({ text, isError }) {
    const line = document.createElement('div');
    line.textContent = text;
    line.className = isError ? 'error' : '';
    document.body.append(line);
  }

  function prepare() {
    const show = (value) => {
      if (typeof value === 'string' || typeof value === 'function' || value instanceof Error) {
        return String(value);
      }
      if (value instanceof Map || value instanceof Set) {
        return `${value.constructor.name} ${JSON.stringify([...value])}`;
      }
      try {
        return JSON.stringify(value) ?? String(value);
      } catch {
        return String(value);
      }
    };
    const print = (isError) => (...values) =>
      postMessage({ text: values.map(show).join(' '), isError });
    console.log = print(false);
    console.info = print(false);
    console.table = print(false);
    console.warn = print(true);
    console.error = print(true);
    addEventListener('unhandledrejection', (event) => print(true)(event.reason));
  }

  // Worker работает отдельно от страницы: бесконечный цикл её не подвесит, и его можно остановить.
  // Метка ready приходит, когда весь обычный код уже выполнен
  const parts = [`(${prepare})();\n`, code, '\n;postMessage({ ready: true });'];
  const worker = new Worker(URL.createObjectURL(new Blob(parts)));
  const timer = setTimeout(() => {
    worker.terminate();
    put({ text: `Timeout: ${timeLimit / 1000} s`, isError: true });
  }, timeLimit);
  worker.onmessage = ({ data }) => (data.ready ? clearTimeout(timer) : put(data));
  worker.onerror = (event) => {
    clearTimeout(timer);
    put({ text: event.message, isError: true });
  };
}

export function makeHtmlPage(code) {
  return `${HEAD}<style>body{${COLORS}font:17px/1.5 system-ui,sans-serif}</style>${toScript(keepLinksInside)}${code}`;
}

export function makeConsolePage(code) {
  return `${HEAD}<style>body{${COLORS}font:700 17px/1.6 Consolas,ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere}.error{color:#c0301a}</style><body>${toScript(showConsole, code, TIME_LIMIT)}`;
}
