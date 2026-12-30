import Link from 'next/link';
import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { Button } from '@/components/ui/Button';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { SlowNote } from '@/components/ui/SlowNote';
import { useLocale } from '@/context/LocaleContext';
import styles from './AuthLayout.module.css';

const MOODS = { idle: 'idle', sending: 'talking', error: 'sad', success: 'win' };

// Герой слева, форма справа. Вход и регистрация отличаются только полями и текстами.
// top — что показать над формой, card — карточка вместо площадки с героем,
// note — подсказка под формой, result — что показать вместо формы, когда всё получилось
export function AuthLayout({
  hero,
  top,
  card,
  texts,
  form,
  onSubmit,
  note,
  result,
  linkText,
  linkHref,
  question,
  children,
}) {
  const { ui, getErrorText } = useLocale();
  const { stage, errors, formRef, handleChange, isChecking } = form;

  if (isChecking) {
    return (
      <Section>
        <Loader />
      </Section>
    );
  }

  const isBusy = stage === 'sending' || stage === 'success';

  return (
    <Section>
      {top}
      <div className={`${styles.grid} ${card ? styles.withCard : ''}`}>
        {card || (
          <div className={styles.stage} style={HERO_THEMES[hero]}>
            <Character hero={hero} state={MOODS[stage]} className={styles.hero} decorative />
          </div>
        )}
        <div>
          <h1 className={styles.title}>{texts.title}</h1>
          {result ? (
            <div role="status">{result}</div>
          ) : (
            <>
              <p className={styles.text}>{texts.text}</p>
              {/* method="post": если JavaScript не успел загрузиться, пароль не попадёт в адрес страницы */}
              <form ref={formRef} method="post" noValidate onSubmit={onSubmit} onChange={handleChange}>
                <fieldset className={styles.fields} disabled={isBusy}>
                  {children}
                  {errors.form && (
                    <p className={styles.error} role="alert">
                      {getErrorText(errors.form)}
                    </p>
                  )}
                  <Button type="submit">{stage === 'sending' ? texts.sending : texts.submit}</Button>
                </fieldset>
                <p className={styles.status} role="status">
                  {stage === 'success' && <strong className={styles.success}>{ui.auth.success}</strong>}
                  <SlowNote isWaiting={stage === 'sending'} />
                </p>
              </form>
              {note && <p className={styles.note}>{note}</p>}
            </>
          )}
          {linkText && (
            <p className={styles.other}>
              {question} <Link href={linkHref}>{linkText}</Link>
            </p>
          )}
        </div>
      </div>
    </Section>
  );
}
