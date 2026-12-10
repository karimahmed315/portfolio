import { Fragment } from 'react';
import type { CSSProperties } from 'react';

interface Props {
  text: string;
  /** Milliseconds between letters */
  step?: number;
  /** Milliseconds before the first letter */
  delay?: number;
  /** Letters arrive out of focus too. Costly per letter, so keep it for short display lines. */
  blur?: boolean;
}

/*
 * Sets a line letter by letter, like type on a press. Words are kept whole so lines only break between
 * them. Screen readers get the sentence once; the letters are presentation.
 */
export function Typeset({ text, step = 14, delay = 0, blur = false }: Props) {
  let index = 0;
  const words = text.split(' ');
  return (
    <>
      <span className="vh">{text}</span>
      <span className={blur ? 'ts ts--blur' : 'ts'} aria-hidden="true">
        {words.map((word, w) => (
          <Fragment key={`${word}-${w}`}>
            <span className="ts__w">
              {[...word].map((ch, c) => {
                const style = { '--d': `${delay + index++ * step}ms` } as CSSProperties;
                return (
                  <span key={c} className="ts__l" style={style}>
                    {ch}
                  </span>
                );
              })}
            </span>
            {w < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    </>
  );
}
