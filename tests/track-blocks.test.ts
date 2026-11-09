import { describe, expect, test } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { FeatureList } from "@/components/track/feature-list";
import { QuickFacts } from "@/components/track/quick-facts";

describe("QuickFacts", () => {
  test("shows each fact's label and value", () => {
    const html = renderToStaticMarkup(QuickFacts({ facts: [{ label: "Level", value: "Beginner" }, { label: "Format", value: "Live" }] }));
    expect(html).toContain("Level");
    expect(html).toContain("Beginner");
    expect(html).toContain("Format");
  });

  test("renders nothing when there are no facts", () => {
    expect(QuickFacts({ facts: [] })).toBeNull();
  });
});

describe("FeatureList", () => {
  test("lists every feature", () => {
    const html = renderToStaticMarkup(FeatureList({ features: ["One", "Two"] }));
    expect(html).toContain("One");
    expect(html).toContain("Two");
  });

  test("renders nothing when there are no features", () => {
    expect(FeatureList({ features: [] })).toBeNull();
  });
});
