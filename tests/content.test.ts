import { describe, expect, test } from "vitest";
import { FAQ } from "@/content/faq";
import { PRIVACY_BLOCKS } from "@/content/privacy";
import { findUnsafeInlineHtml } from "@/lib/inline-html";

function allInlineHtml(): string[] {
  const out: string[] = [FAQ.intro, FAQ.footer.text];
  for (const item of FAQ.items) out.push(...item.answer);
  for (const block of PRIVACY_BLOCKS) {
    if ("html" in block) out.push(block.html);
    else if (block.type === "ul") out.push(...block.items);
    else for (const row of block.rows) out.push(...row.cells);
  }
  return out;
}

describe("legacy content carried over", () => {
  test("keeps all 13 FAQ questions and the 10 privacy sections", () => {
    expect(FAQ.items).toHaveLength(13);
    expect(PRIVACY_BLOCKS.filter((b) => b.type === "h2")).toHaveLength(10);
  });

  test("the fee token appears in the FAQ so the live fee can be filled in", () => {
    expect(FAQ.items.flatMap((i) => i.answer).some((a) => a.includes("{{ONBOARDING_FEE}}"))).toBe(true);
  });

  test("points the apply links at the new /apply route, not the legacy /application", () => {
    expect(allInlineHtml().join("\n")).not.toContain('href="/application"');
  });
});

describe("findUnsafeInlineHtml", () => {
  test("all shipped inline markup uses only allowed tags and safe link targets", () => {
    for (const html of allInlineHtml()) expect(findUnsafeInlineHtml(html)).toEqual([]);
  });

  test("flags scripts, event handlers and javascript: links", () => {
    expect(findUnsafeInlineHtml("<script>x</script>")).toContain("script");
    expect(findUnsafeInlineHtml('<a href="/x" onclick="y()">z</a>')).toContain("onclick");
    expect(findUnsafeInlineHtml('<a href="javascript:alert(1)">z</a>')).toContain("href:javascript:alert(1)");
    expect(findUnsafeInlineHtml('<img src="x">')).toContain("img");
  });

  test("allows <a>, <code>, <em>, <strong> and relative, https and mailto links", () => {
    expect(
      findUnsafeInlineHtml('<a href="/faq">a</a> <a href="https://x.test">b</a> <a href="mailto:a@b.test">c</a> <code>d</code> <em>e</em> <strong>f</strong>'),
    ).toEqual([]);
  });
});
