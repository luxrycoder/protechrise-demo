import type { ElementType } from "react";
import { assertSafeInlineHtml } from "@/lib/inline-html";

type Props = {
  readonly html: string;
  readonly as?: ElementType;
  readonly className?: string;
  /** Takes links out of the tab order but keeps them clickable. Only for a visual copy of content that is exposed elsewhere. */
  readonly untabbableLinks?: boolean;
};

/** Renders repo-owned inline markup (links, code, emphasis). Throws on anything outside the allowed set. */
export function InlineHtml({ html, as: Tag = "span", className, untabbableLinks = false }: Props) {
  const safe = assertSafeInlineHtml(html);
  const markup = untabbableLinks ? safe.replace(/<a(?=\s)/gi, '<a tabindex="-1"') : safe;
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: markup }} />;
}
