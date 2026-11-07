import type { FaqItem } from "@/content/types";
import { InlineHtml } from "@/components/inline-html";
import { fillFeeToken } from "@/lib/fee";
import styles from "./faq-list.module.css";

/**
 * Native <details> accordion: works without JavaScript and is keyboard- and screen-reader-accessible
 * out of the box. The live fee is filled in on the server, so it never flashes a placeholder.
 */
export function FaqList({ items, fee }: { readonly items: readonly FaqItem[]; readonly fee: string | null }) {
  return (
    <div className={styles.list}>
      {items.map((item) => (
        <details key={item.question} className={styles.item}>
          <summary className={styles.question}>{item.question}</summary>
          <div className={styles.answer}>
            {item.answer.map((paragraph, i) => (
              <InlineHtml key={i} as="p" html={fillFeeToken(paragraph, fee)} />
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
