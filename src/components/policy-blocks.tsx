import type { PolicyBlock } from "@/content/types";
import { InlineHtml } from "@/components/inline-html";
import styles from "./prose.module.css";

/** Renders a policy document (privacy, and later terms) from typed content blocks. */
export function PolicyBlocks({ blocks }: { readonly blocks: readonly PolicyBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`;
        switch (block.type) {
          case "eyebrow":
            return <InlineHtml key={key} html={block.html} className={styles.eyebrow} />;
          case "h1":
            return <InlineHtml key={key} as="h1" html={block.html} className={styles.title} />;
          case "updated":
            return <InlineHtml key={key} as="p" html={block.html} className={styles.meta} />;
          case "h2":
            return <InlineHtml key={key} as="h2" html={block.html} />;
          case "p":
            return <InlineHtml key={key} as="p" html={block.html} />;
          case "ul":
            return (
              <ul key={key}>
                {block.items.map((item, i) => (
                  <InlineHtml key={`${key}-${i}`} as="li" html={item} />
                ))}
              </ul>
            );
          case "table":
            return (
              <div key={key} className={styles.tableWrap}>
                <table>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr key={`${key}-r${r}`}>
                        {row.cells.map((cell, c) => (
                          <InlineHtml key={`${key}-r${r}c${c}`} as={row.header ? "th" : "td"} html={cell} />
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </>
  );
}
