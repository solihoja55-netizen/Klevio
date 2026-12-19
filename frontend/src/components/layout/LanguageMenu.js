'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Flag, LANGUAGES } from '@/components/course/Flag';
import { useLocale } from '@/context/LocaleContext';
import styles from './LanguageMenu.module.css';

// Языки, которые можно изучать. Язык интерфейса меняет LocaleButton. Ссылка ведёт на лестницу уровней этого языка
export function LanguageMenu() {
  const { ui } = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const boxRef = useRef(null);
  const buttonRef = useRef(null);

  // Открытый список закрывают нажатие мимо, Esc и переход дальше по Tab
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    function handleOutside(event) {
      if (!boxRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    function handleKey(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        buttonRef.current.focus();
      }
    }
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('focusin', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('focusin', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  return (
    <div ref={boxRef} className={styles.box}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-expanded={isOpen}
        aria-controls="languages"
        onClick={() => setIsOpen(!isOpen)}
      >
        {ui.header.language}
        <svg className={styles.arrow} viewBox="0 0 12 8" aria-hidden="true">
          <path d="M1 1.500l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      <ul id="languages" className={styles.list} hidden={!isOpen}>
        {LANGUAGES.map((track) => (
          <li key={track}>
            <Link
              href={`/categories/languages?track=${track}`}
              className={styles.language}
              onClick={() => setIsOpen(false)}
            >
              <Flag track={track} />
              {ui.category.tracks[track].name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
