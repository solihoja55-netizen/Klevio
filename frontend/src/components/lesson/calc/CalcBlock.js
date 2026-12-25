'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { useLocale } from '@/context/LocaleContext';
import { parseFormula } from '@/lib/calcExpr';
import { Block } from '../visual/Block';
import CURRENCIES from './currencies.json';
import styles from './CalcBlock.module.css';

const STORAGE_KEY = 'klevio-currency';
const COLORS = ['blue', 'yellow', 'green', 'red', 'sky'];

// Валюту ученик выбирает один раз, сайт запоминает её в браузере. Если хранить нельзя,
// выбор живёт в памяти до перезагрузки. На сервере всегда сумы — так страница совпадёт при загрузке
const CHANGE_EVENT = 'klevio-currency';
let memoryCurrency = 'UZS';

function readCurrency() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (CURRENCIES[saved]) return saved;
  } catch {
    // хранилище запрещено
  }
  return memoryCurrency;
}

function saveCurrency(currency) {
  memoryCurrency = currency;
  try {
    localStorage.setItem(STORAGE_KEY, currency);
  } catch {
    // браузер не даёт хранить данные — валюта запомнится только до перезагрузки
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(callback) {
  window.addEventListener('storage', callback); // выбор в другой вкладке
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

// Числа-примеры в уроке записаны в сумах. Для другой валюты берём «круглое» число
// примерно того же размера. Это только пример для ученика, а не курс обмена
function exampleValue(value, currency) {
  const { scale } = CURRENCIES[currency];
  if (scale === 1 || value <= 0) return value;
  const x = value * scale;
  const unit = Math.pow(10, Math.floor(Math.log10(x)) - 1); // два значащих знака: 96 → 96, 1234 → 1200
  return Number((Math.max(1, Math.round(x / unit)) * unit).toPrecision(2)); // toPrecision убирает хвосты вроде 4.800000000000001
}

function moneyStep(value, currency) {
  const x = exampleValue(value, currency) / 10;
  return x >= 1 ? Math.pow(10, Math.floor(Math.log10(x))) : 1;
}

// Граница поля. У денег она тоже записана в сумах, как и число-пример
function getLimit(field, name, currency) {
  const limit = field[name];
  return limit != null && field.kind === 'money' ? exampleValue(limit, currency) : limit;
}

// Число из поля: пустое поле — это 0, а за границы поля выйти нельзя
function toNumber(field, raw, currency) {
  const x = Number.parseFloat(raw) || 0;
  const max = getLimit(field, 'max', currency) ?? Infinity;
  return Math.min(max, Math.max(getLimit(field, 'min', currency) ?? 0, x));
}

// Калькулятор урока «Бизнеса и финансов». Поля и формулы пришли из урока (visual.calculator),
// формулы считает parseFormula — без eval
export function CalcBlock({ number, calculator }) {
  const { ui, code, fill, formatNumber } = useLocale();
  const t = ui.lesson.calc;
  const currency = useSyncExternalStore(subscribe, readCurrency, () => 'UZS');
  const [values, setValues] = useState({}); // текст, который ученик ввёл сам; остальное — числа-примеры

  // Разбираем формулы один раз. Сервер их уже проверил, но старый урок мог сохраниться до проверки
  const compiled = useMemo(() => {
    try {
      const make = (expr) => parseFormula(expr).run;
      return {
        results: calculator.results.map((r) => ({ ...r, run: make(r.expr), when: r.when ? make(r.when) : null })),
        bar: (calculator.bar ?? []).map((b) => ({ ...b, run: make(b.expr) })),
      };
    } catch {
      return null;
    }
  }, [calculator]);

  const hasMoney = calculator.fields.some((f) => f.kind === 'money');
  const currencyNames = useMemo(() => {
    try {
      const names = new Intl.DisplayNames([code, 'en'], { type: 'currency' });
      return (currency) => names.of(currency);
    } catch {
      return (currency) => currency;
    }
  }, [code]);

  if (!compiled) {
    return (
      <Block number={number} title={t.title}>
        <p className={styles.warn}>{t.broken}</p>
      </Block>
    );
  }

  const symbol = currency === 'UZS' ? t.sum : CURRENCIES[currency].symbol;
  const example = (f) => (f.kind === 'money' ? exampleValue(f.value, currency) : f.value);
  const current = Object.fromEntries(
    calculator.fields.map((f) => [f.key, f.key in values ? toNumber(f, values[f.key], currency) : example(f)]),
  );

  function show(value, format) {
    if (!Number.isFinite(value)) return '—';
    const round = (x, digits) => formatNumber(Math.round(x * 10 ** digits) / 10 ** digits || 0); // || 0 убирает «-0»
    switch (format) {
      case 'money':
        return `${round(value, CURRENCIES[currency].digits)} ${symbol}`;
      case 'percent':
        return `${round(value, 1)}%`;
      case 'decimal':
        return round(value, 2);
      case 'months':
        return fill(t.months, { n: Math.round(value * 10) / 10 });
      case 'years':
        return fill(t.years, { n: Math.round(value * 10) / 10 });
      case 'flag':
        return '✓';
      default:
        return round(value, 0);
    }
  }

  function changeCurrency(next) {
    // Денежные поля снова берут пример в новой валюте, остальное ученик сохраняет
    setValues((old) => {
      const kept = { ...old };
      calculator.fields.forEach((f) => f.kind === 'money' && delete kept[f.key]);
      return kept;
    });
    saveCurrency(next);
  }

  // Пока ученик печатает, текст в поле не трогаем: иначе нельзя стереть число и набрать новое.
  // Границы видны в расчёте сразу, а в самом поле — когда из него вышли
  function changeValue(field, text) {
    setValues((old) => ({ ...old, [field.key]: text }));
  }

  // Считаем результаты. Ошибка (например, деление на ноль даёт «—», а не падение) не ломает урок
  let rows = [];
  let parts = [];
  let failed = false;
  try {
    rows = compiled.results
      .filter((r) => !r.when || r.when(current))
      .map((r) => {
        const value = r.run(current);
        const tone = r.tone === 'sign' ? (value >= 0 ? 'good' : 'bad') : r.tone;
        return { ...r, text: show(value, r.format), tone };
      });
    parts = compiled.bar.map((b, i) => ({ label: b.label, value: Math.max(0, b.run(current)) || 0, color: COLORS[i % COLORS.length] }));
  } catch {
    failed = true;
  }
  const total = parts.reduce((sum, p) => sum + p.value, 0) || 1;
  const big = rows.filter((r) => r.big);
  const small = rows.filter((r) => !r.big);

  return (
    <Block number={number} title={t.title}>
      <div className={styles.calc}>
        <div className={styles.head}>
          <h3 dir="auto">{calculator.title}</h3>
          {hasMoney && (
            <label className={styles.currency}>
              <span>{t.currency}</span>
              <select value={currency} onChange={(event) => changeCurrency(event.target.value)}>
                {Object.keys(CURRENCIES).map((c) => (
                  <option key={c} value={c}>
                    {currencyNames(c)}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <div className={styles.form}>
          {calculator.fields.map((f) => {
            const unit = f.kind === 'money' ? symbol : f.kind === 'percent' ? '%' : '';
            const step = f.kind === 'money' ? moneyStep(f.value, currency) : (f.step ?? 1);
            return (
              <label key={f.key}>
                <span dir="auto">{unit ? `${f.label}, ${unit}` : f.label}</span>
                <input
                  type="number"
                  inputMode="decimal"
                  value={values[f.key] ?? example(f)}
                  step={step}
                  min={getLimit(f, 'min', currency) ?? 0}
                  max={getLimit(f, 'max', currency)}
                  onChange={(event) => changeValue(f, event.target.value)}
                  onBlur={() => f.key in values && changeValue(f, String(current[f.key]))}
                />
              </label>
            );
          })}
        </div>
        <div className={styles.out} aria-live="polite">
          {failed ? (
            <p className={styles.warn}>{t.error}</p>
          ) : (
            <>
              {big.map((r) => (
                <div key={r.label} className={`${styles.big} ${r.tone ? styles[r.tone] : ''}`}>
                  <span dir="auto">{r.label}</span>
                  <b>
                    <bdi>{r.text}</bdi>
                  </b>
                </div>
              ))}
              {small.length > 0 && (
                <ul className={styles.list}>
                  {small.map((r) => (
                    <li key={r.label}>
                      <span dir="auto">{r.label}</span>
                      <b>
                        <bdi>{r.text}</bdi>
                      </b>
                    </li>
                  ))}
                </ul>
              )}
              {parts.length > 0 && (
                <>
                  <div className={styles.bar} aria-hidden="true">
                    {parts.map((p) => (
                      <span key={p.label} className={styles[p.color]} style={{ width: `${(p.value / total) * 100}%` }} />
                    ))}
                  </div>
                  <div className={styles.legend}>
                    {parts.map((p) => (
                      <span key={p.label}>
                        <i className={styles[p.color]} />
                        <bdi>{p.label}</bdi>
                      </span>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
        {calculator.note && <p className={styles.note} dir="auto">{calculator.note}</p>}
      </div>
    </Block>
  );
}
