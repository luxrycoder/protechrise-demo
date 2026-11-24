import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import manifest from "@/app/manifest";
import { tokens } from "@/styles/tokens";

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe("web manifest and app icons (#20)", () => {
  test("manifest() returns branded ProTech Rise Academy metadata using design tokens", () => {
    const data = manifest();

    expect(data.name).toBe("ProTech Rise Academy");
    expect(data.short_name).toBe("ProTech Rise");
    expect(data.start_url).toBe("/");
    expect(data.display).toBe("standalone");
    expect(data.background_color).toBe(tokens.colorBg);
    expect(data.theme_color).toBe(tokens.colorPrimaryDeep);
    expect(data.icons).toEqual([
      { src: "/icon.png", sizes: "192x192", type: "image/png" },
    ]);
  });

  test("app icon and Apple touch icon exist as valid PNG metadata files", () => {
    for (const filename of ["icon.png", "apple-icon.png"]) {
      const filePath = path.join(process.cwd(), "src/app", filename);
      expect(existsSync(filePath), `${filename} should exist`).toBe(true);
      const header = readFileSync(filePath).subarray(0, 8);
      expect(header.equals(PNG_MAGIC), `${filename} should be a valid PNG`).toBe(true);
    }
  });
});
