import type { MetadataRoute } from "next";
import { tokens } from "@/styles/tokens";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ProTech Rise Academy",
    short_name: "ProTech Rise",
    description: "Scholarship-first, career-focused online tech training for learners across Africa.",
    start_url: "/",
    display: "standalone",
    background_color: tokens.colorBg,
    theme_color: tokens.colorPrimaryDeep,
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
    ],
  };
}
