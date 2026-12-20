import { ChessBoard } from '../ChessBoard';
import { Figure, LessonText } from '../LessonText';

// Заголовок в начале текста повторяет название урока, здесь он не нужен
function getText(content) {
  return content.replace(/^\s*# .*(\n|$)/, '').trim();
}

export function hasExplanation({ content, images, chessPosition }) {
  return Boolean(getText(content) || images.length > 0 || chessPosition);
}

// Подробный текст урока, картинки и доска
export function Explanation({ lesson: { content, images, chessPosition }, lang, contentLang }) {
  const text = getText(content);
  return (
    <>
      {text && (
        <div lang={contentLang} dir="ltr">
          <LessonText text={text} lang={lang} contentLang={contentLang} />
        </div>
      )}
      {images.map((image, i) => (
        <Figure key={i} src={image.url} caption={image.alt} />
      ))}
      {chessPosition && <ChessBoard fen={chessPosition} />}
    </>
  );
}
