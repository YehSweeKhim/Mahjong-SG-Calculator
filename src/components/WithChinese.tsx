import type { ReactNode } from 'react';

/** Chinese runs lifted to sit level with the English (see .chinese-aligned in chinese.css) */
function chinese(text: string): ReactNode[] {
  // Splitting on a captured group puts the Chinese at the odd positions
  return text.split(/([一-鿿]+)/).map((part, i) =>
    i % 2 ? (
      <span className="chinese-aligned" lang="zh" key={i}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/** Text without its **bold** marks: for searching and for comparing words */
export const withoutBold = (text: string) => text.replace(/\*\*/g, '');

/**
 * Text with Chinese in it, e.g. "Men Qing (门清)". The characters hang below the line that English sits on, so
 * each run of them is lifted to sit level. Words between ** and ** are bold, for what a reader must not miss:
 * "going **clockwise**".
 */
export function WithChinese({ children }: { children: string }) {
  // Splitting on a captured group puts the bold words at the odd positions
  return children.split(/\*\*([^*]+)\*\*/).map((part, i) =>
    i % 2 ? (
      <strong className="font-bold text-foreground" key={i}>
        {chinese(part)}
      </strong>
    ) : (
      <span key={i} className="contents">
        {chinese(part)}
      </span>
    ),
  );
}
