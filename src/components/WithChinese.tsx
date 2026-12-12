/**
 * Text with Chinese in it, e.g. "Men Qing (门清)". The characters hang below the line that English sits on, so
 * each run of them is lifted to sit level (see .chinese-aligned in chinese.css).
 */
export function WithChinese({ children }: { children: string }) {
  // Splitting on a captured group puts the Chinese at the odd positions
  return children.split(/([一-鿿]+)/).map((part, i) =>
    i % 2 ? (
      <span className="chinese-aligned" lang="zh" key={i}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}
